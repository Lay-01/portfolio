import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Pool } from 'pg'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'crypto'
import { readFile } from 'fs/promises'
import path from 'path'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3002

app.use(cors())
// Basic security headers (the HTML pages get the full policy from vercel.json).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  next()
})
app.use(express.json({ limit: '15mb' }))

// Neon connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : undefined,
})

// Keep the process alive if Neon closes an idle connection.
pool.on('error', (err) => {
  console.error('pg pool error:', err.message)
})

// =====================
// DB schema & migrations
// =====================

pool.query(`CREATE TABLE IF NOT EXISTS admins (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  salt text NOT NULL,
  failed_attempts int NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_failed_at timestamptz
)`).catch((err) => console.error('admins table init failed:', err.message))

pool.query(`CREATE TABLE IF NOT EXISTS admin_sessions (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  admin_id text NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours')
)`).catch((err) => console.error('admin_sessions table init failed:', err.message))

pool.query(`CREATE TABLE IF NOT EXISTS inquiries (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  "submittedAt" timestamptz NOT NULL DEFAULT now(),
  "read" boolean NOT NULL DEFAULT false,
  ip text,
  "userAgent" text
)`).catch((err) => console.error('inquiries table init failed:', err.message))

pool.query(`CREATE TABLE IF NOT EXISTS portfolio_content (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
)`).catch((err) => console.error('portfolio_content table init failed:', err.message))

// Image bucket — binaries stored in Postgres, served by path (e.g. "images/foo.jpg", "laymp.jpg")
pool.query(`CREATE TABLE IF NOT EXISTS images (
  name text PRIMARY KEY,
  content_type text NOT NULL DEFAULT 'application/octet-stream',
  data bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`).catch((err) => console.error('images table init failed:', err.message))

// =====================
// Password helpers (scrypt, no extra deps)
// =====================

function deriveHash(password, salt) {
  return scryptSync(password, salt, 64).toString('hex')
}

function verifyStoredPassword(password, salt, storedHash) {
  const testHash = deriveHash(password, salt)
  const a = Buffer.from(testHash, 'hex')
  const b = Buffer.from(storedHash, 'hex')
  return a.length === b.length && timingSafeEqual(a, b)
}

// =====================
// Auth helpers
// =====================

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Unauthorized' })

  const tokenHash = createHash('sha256').update(token).digest('hex')

  pool.query('SELECT id, admin_id, expires_at FROM admin_sessions WHERE token_hash = $1', [tokenHash])
    .then((sessionResult) => {
      if (!sessionResult.rows.length) return res.status(401).json({ error: 'Unauthorized' })
      const session = sessionResult.rows[0]
      if (new Date(session.expires_at) < new Date()) {
        pool.query('DELETE FROM admin_sessions WHERE id = $1', [session.id]).catch(() => {})
        return res.status(401).json({ error: 'Session expired' })
      }
      req.adminSession = session
      next()
    })
    .catch(() => res.status(500).json({ error: 'Auth check failed' }))
}

function makeSession(token, adminId) {
  const tokenHash = createHash('sha256').update(token).digest('hex')
  return pool.query(
    `INSERT INTO admin_sessions (id, admin_id, token_hash, created_at, expires_at)
     VALUES ($1, $2, $3, now(), now() + interval '24 hours')
     RETURNING *`,
    [randomBytes(32).toString('hex'), adminId, tokenHash]
  ).then((res) => res.rows[0])
}

// =====================
// Admin account setup
// =====================

app.get('/api/admin/status', async (req, res) => {
  try {
    const cnt = await pool.query('SELECT count(*) FROM admins')
    res.json({ setupRequired: Number(cnt.rows[0].count) === 0 })
  } catch (err) {
    console.error('status error', err)
    res.status(500).json({ error: 'Failed to check status' })
  }
})

app.post('/api/admin/setup', async (req, res) => {
  try {
    const cnt = await pool.query('SELECT count(*) FROM admins')
    if (Number(cnt.rows[0].count) > 0) return res.status(403).json({ error: 'Admin already configured' })

    const { email, password } = req.body || {}
    if (!email || !password || password.length < 8) {
      return res.status(400).json({ error: 'email and password (min 8 chars) required' })
    }

    const salt = randomBytes(16).toString('hex')
    const password_hash = deriveHash(password, salt)

    const adminResult = await pool.query(
      `INSERT INTO admins (id, email, password_hash, salt)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [randomBytes(32).toString('hex'), email, password_hash, salt]
    )

    const token = randomBytes(32).toString('hex')
    await makeSession(token, adminResult.rows[0].id)
    res.json({ token })
  } catch (err) {
    console.error('setup error', err)
    res.status(500).json({ error: 'Setup failed' })
  }
})

// =====================
// Portfolio content (editable via admin panel)
// =====================

const PORTFOLIO_KEYS = new Set([
  'profile',
  'education',
  'projects',
  'projectCategories',
  'skills',
  'skillCategories',
  'experience',
  'certificates',
  'extracurriculars',
  'socialLinks',
  'contactLinks',
  'resume',
])

// Short in-memory cache so warm instances skip the DB round trip.
// Invalidated on every admin write so edits show up immediately.
const PORTFOLIO_CACHE_TTL = 30_000
let portfolioCache = null

function clearPortfolioCache() {
  portfolioCache = null
}

app.get('/api/portfolio', async (req, res) => {
  res.set('Cache-Control', 'public, max-age=10, stale-while-revalidate=60')
  try {
    if (portfolioCache && Date.now() - portfolioCache.at < PORTFOLIO_CACHE_TTL) {
      res.json(portfolioCache.data)
      return
    }
    const result = await pool.query('SELECT key, value FROM portfolio_content')
    const out = {}
    for (const row of result.rows) out[row.key] = row.value
    portfolioCache = { data: out, at: Date.now() }
    res.json(out)
  } catch (err) {
    console.error('portfolio fetch failed', err)
    res.status(500).json({ error: 'Failed to fetch portfolio content' })
  }
})

app.get('/api/portfolio/:key', async (req, res) => {
  const { key } = req.params
  if (!PORTFOLIO_KEYS.has(key)) return res.status(404).json({ error: 'Unknown key' })
  try {
    const result = await pool.query('SELECT value FROM portfolio_content WHERE key = $1', [key])
    if (!result.rows.length) return res.json({ [key]: null })
    res.json({ [key]: result.rows[0].value })
  } catch (err) {
    console.error('portfolio fetch failed', err)
    res.status(500).json({ error: 'Failed to fetch portfolio content' })
  }
})

app.put('/api/admin/portfolio/:key', requireAuth, async (req, res) => {
  const { key } = req.params
  if (!PORTFOLIO_KEYS.has(key)) return res.status(404).json({ error: 'Unknown key' })
  try {
    const value = req.body ?? null
    await pool.query(
      `INSERT INTO portfolio_content (key, value, updated_at)
       VALUES ($1, $2::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [key, JSON.stringify(value)]
    )
    clearPortfolioCache()
    res.json({ ok: true })
  } catch (err) {
    console.error('portfolio save failed', err)
    res.status(500).json({ error: 'Failed to save portfolio content' })
  }
})

app.delete('/api/admin/portfolio/:key', requireAuth, async (req, res) => {
  const { key } = req.params
  if (!PORTFOLIO_KEYS.has(key)) return res.status(404).json({ error: 'Unknown key' })
  try {
    await pool.query('DELETE FROM portfolio_content WHERE key = $1', [key])
    clearPortfolioCache()
    res.json({ ok: true })
  } catch (err) {
    console.error('portfolio delete failed', err)
    res.status(500).json({ error: 'Failed to delete portfolio content' })
  }
})

// =====================
// Image bucket (admin upload/list/delete)
// Served publicly by the middleware before the JSON 404 below.
// =====================

function sanitizeImageName(raw) {
  // Express 5 wildcard params arrive as string arrays — join segments back into a path.
  const joined = Array.isArray(raw) ? raw.join('/') : String(raw || '')
  const name = joined.replace(/^\/+/, '')
  if (!name || name.length > 500 || name.includes('..') || name.includes('\0')) return null
  return name
}

app.get('/api/admin/images', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT name, content_type, octet_length(data) AS size, updated_at FROM images ORDER BY name'
    )
    res.json(result.rows)
  } catch (err) {
    console.error('images list failed', err)
    res.status(500).json({ error: 'Failed to list images' })
  }
})

app.put('/api/admin/images/*splat', requireAuth, async (req, res) => {
  const name = sanitizeImageName(req.params.splat)
  if (!name) return res.status(400).json({ error: 'Invalid image name' })
  const { data, contentType } = req.body || {}
  if (typeof data !== 'string' || !data) return res.status(400).json({ error: 'Base64 data required' })
  const buf = Buffer.from(data, 'base64')
  if (!buf.length || buf.length > 10 * 1024 * 1024) return res.status(400).json({ error: 'Image size must be 1 byte – 10 MB' })
  try {
    await pool.query(
      `INSERT INTO images (name, content_type, data, updated_at)
       VALUES ($1, $2, $3, now())
       ON CONFLICT (name) DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data, updated_at = now()`,
      [name, contentType || 'application/octet-stream', buf]
    )
    imageCache.delete(name)
    res.json({ ok: true, name, size: buf.length })
  } catch (err) {
    console.error('image upload failed', err)
    res.status(500).json({ error: 'Failed to save image' })
  }
})

app.delete('/api/admin/images/*splat', requireAuth, async (req, res) => {
  const name = sanitizeImageName(req.params.splat)
  if (!name) return res.status(400).json({ error: 'Invalid image name' })
  try {
    const result = await pool.query('DELETE FROM images WHERE name = $1', [name])
    imageCache.delete(name)
    if (!result.rowCount) return res.status(404).json({ error: 'Image not found' })
    res.json({ ok: true })
  } catch (err) {
    console.error('image delete failed', err)
    res.status(500).json({ error: 'Failed to delete image' })
  }
})

// =====================
// Contact form
// =====================

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {}
  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: 'name, email, subject and message are required' })
    return
  }
  if (typeof name !== 'string' || name.length < 2 || name.length > 100 ||
      typeof email !== 'string' || !EMAIL_RE.test(email) ||
      typeof message !== 'string' || message.length < 1 || message.length > 2000 ||
      typeof subject !== 'string' || subject.length > 200) {
    res.status(400).json({ error: 'Validation failed' })
    return
  }
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || null
  const userAgent = req.headers['user-agent'] || null
  pool.query(
    `INSERT INTO inquiries (name, email, subject, message, "submittedAt", read, ip, "userAgent") VALUES ($1,$2,$3,$4,$5,false,$6,$7) RETURNING id`,
    [name, email, subject || null, message, new Date(), ip, userAgent]
  ).then(({ rows }) => {
    if (rows.length === 0) {
      res.status(500).json({ error: 'Failed to create inquiry' })
      return
    }
    res.status(201).json({ id: rows[0].id })
  }).catch((err) => {
    console.error('insert failed', err)
    res.status(500).json({ error: 'Failed to create inquiry' })
  })
})

// =====================
// Admin login
// =====================

// Lockout configuration
const MAX_FAILED_ATTEMPTS = 3
const LOCKOUT_DURATION_MS = 24 * 60 * 60 * 1000 // 24 hours

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    res.status(400).json({ error: 'email and password required' })
    return
  }
  try {
    // Fetch admin with lockout fields
    const result = await pool.query(
      `SELECT id, email, password_hash, salt, failed_attempts, locked_until, last_failed_at
       FROM admins WHERE email = $1`,
      [email]
    )
    if (result.rows.length === 0) {
      // Don't reveal if account exists - use same error message
      res.status(401).json({ error: 'Invalid credentials' })
      return
    }

    const admin = result.rows[0]

    // Check if account is locked
    if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
      const lockoutEnds = new Date(admin.locked_until).toLocaleString()
      res.status(423).json({
        error: 'Account locked due to too many failed attempts',
        lockedUntil: admin.locked_until,
        message: `Account is locked. Try again after ${lockoutEnds}.`
      })
      return
    }

    // Verify password
    if (!verifyStoredPassword(password, admin.salt, admin.password_hash)) {
      // Increment failed attempts
      const newFailedAttempts = (admin.failed_attempts || 0) + 1
      const now = new Date()

      let updateQuery = `
        UPDATE admins
        SET failed_attempts = $1, last_failed_at = $2`
      const params = [newFailedAttempts, now]

      // Lock account if max attempts reached
      if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockedUntil = new Date(now.getTime() + LOCKOUT_DURATION_MS)
        updateQuery += `, locked_until = $${params.length + 1}`
        params.push(lockedUntil)
      }

      updateQuery += ` WHERE id = $${params.length + 1}`
      params.push(admin.id)

      await pool.query(updateQuery, params)

      // Return appropriate error based on lockout status
      if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
        res.status(423).json({
          error: 'Account locked due to too many failed attempts',
          lockedUntil: new Date(now.getTime() + LOCKOUT_DURATION_MS).toISOString(),
          message: 'Account locked for 24 hours after 3 consecutive failed attempts.'
        })
        return
      }

      res.status(401).json({
        error: 'Invalid credentials',
        attemptsRemaining: MAX_FAILED_ATTEMPTS - newFailedAttempts
      })
      return
    }

    // Successful login - reset failed attempts and lockout
    await pool.query(
      `UPDATE admins SET failed_attempts = 0, locked_until = NULL, last_failed_at = NULL WHERE id = $1`,
      [admin.id]
    )

    const token = randomBytes(32).toString('hex')
    await makeSession(token, admin.id)
    res.json({ token })
  } catch (err) {
    console.error('login error', err)
    res.status(500).json({ error: 'Login failed' })
  }
})

// =====================
// Admin lockout management (require auth)
// =====================

// Check lockout status for an admin (by email)
app.get('/api/admin/lockout-status', requireAuth, async (req, res) => {
  try {
    const { email } = req.query
    if (!email) {
      res.status(400).json({ error: 'email query parameter required' })
      return
    }
    const result = await pool.query(
      `SELECT email, failed_attempts, locked_until, last_failed_at
       FROM admins WHERE email = $1`,
      [email]
    )
    if (!result.rows.length) {
      res.status(404).json({ error: 'Admin not found' })
      return
    }
    const admin = result.rows[0]
    const isLocked = admin.locked_until && new Date(admin.locked_until) > new Date()
    res.json({
      email: admin.email,
      failedAttempts: admin.failed_attempts || 0,
      isLocked,
      lockedUntil: admin.locked_until,
      lastFailedAt: admin.last_failed_at,
      maxAttempts: MAX_FAILED_ATTEMPTS,
      lockoutDurationHours: LOCKOUT_DURATION_MS / (60 * 60 * 1000)
    })
  } catch (err) {
    console.error('lockout-status error', err)
    res.status(500).json({ error: 'Failed to fetch lockout status' })
  }
})

// Manually unlock an admin account (require auth)
app.post('/api/admin/unlock', requireAuth, async (req, res) => {
  try {
    const { email } = req.body || {}
    if (!email) {
      res.status(400).json({ error: 'email required' })
      return
    }
    const result = await pool.query(
      `UPDATE admins
       SET failed_attempts = 0, locked_until = NULL, last_failed_at = NULL
       WHERE email = $1
       RETURNING email`,
      [email]
    )
    if (!result.rows.length) {
      res.status(404).json({ error: 'Admin not found' })
      return
    }
    res.json({ ok: true, message: `Account ${email} has been unlocked` })
  } catch (err) {
    console.error('unlock error', err)
    res.status(500).json({ error: 'Failed to unlock account' })
  }
})

// =====================
// Session management
// =====================

app.post('/api/admin/logout', requireAuth, async (req, res) => {
  try {
    const authHeader = req.headers.authorization || ''
    const tokenHash = createHash('sha256').update(authHeader.slice(7)).digest('hex')
    await pool.query('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' })
  }
})

app.get('/api/admin/me', requireAuth, async (req, res) => {
  try {
    const adminId = req.adminSession.admin_id
    const admin = await pool.query('SELECT id, email FROM admins WHERE id = $1', [adminId])
    if (!admin.rows.length) return res.status(404).json({ error: 'Admin not found' })
    res.json({ email: admin.rows[0].email })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch admin' })
  }
})

// =====================
// Admin inquiries stats
// =====================

app.get('/api/admin/stats', requireAuth, async (req, res) => {
  try {
    const total = await pool.query('SELECT count(*) FROM inquiries')
    const unread = await pool.query("SELECT count(*) FROM inquiries WHERE \"read\" = false")
    res.json({ total: Number(total.rows[0].count), unread: Number(unread.rows[0].count) })
  } catch (err) {
    res.status(500).json({ error: 'Database error' })
  }
})

// =====================
// Admin inquiries CRUD + search
// =====================

const PAGE_SIZE = 20

function parseInqUrl(urlString) {
  const u = new URL(urlString, 'http://localhost')
  return {
    page: Math.max(1, parseInt(u.searchParams.get('page') || '1', 10) || 1),
    limit: Math.min(100, Math.max(1, parseInt(u.searchParams.get('limit') || String(PAGE_SIZE), 10) || PAGE_SIZE)),
    read: u.searchParams.get('read'),
    q: u.searchParams.get('q') || null,
  }
}

function listInquiries({ page, limit, read, q }) {
  let sql = 'SELECT id, name, email, subject, message, "submittedAt", "read", ip, "userAgent" FROM inquiries'
  const params = []
  const conditions = []

  if (read === 'true') { conditions.push(`"read" = $${params.length + 1}`); params.push(true) }
  if (read === 'false') { conditions.push(`"read" = $${params.length + 1}`); params.push(false) }
  if (q) {
    conditions.push(`(name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1})`)
    params.push(`%${q}%`)
  }

  if (conditions.length > 0) sql += ' WHERE ' + conditions.join(' AND ')
  sql += ' ORDER BY "submittedAt" DESC'

  let countSql = 'SELECT count(*) FROM inquiries'
  if (conditions.length > 0) countSql += ' WHERE ' + conditions.join(' AND ')

  return pool.query(countSql, params).then(({ rows }) => {
    const total = Number(rows[0].count)
    const offset = (page - 1) * limit
    return pool.query(`${sql} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, limit, offset]).then(({ rows: rows2 }) => ({
      total,
      page,
      limit,
      data: rows2,
    }))
  }).catch((err) => {
    console.error('listInquiries error:', err.message)
    throw err
  })
}

app.get('/api/admin/inquiries', requireAuth, (req, res) => {
  const q = parseInqUrl(req.url)
  listInquiries(q).then((out) => res.json(out)).catch((err) => {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  })
})

app.patch('/api/admin/inquiries/:id/read', requireAuth, async (req, res) => {
  const id = req.params.id
  const read = (req.body && req.body.read) || false
  try {
    const result = await pool.query('UPDATE inquiries SET "read" = $1 WHERE id = $2', [!!read, id])
    if (!result.rowCount) return res.status(404).json({ error: 'Not found' })
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

app.delete('/api/admin/inquiries/:id', requireAuth, async (req, res) => {
  const id = req.params.id
  try {
    const result = await pool.query('DELETE FROM inquiries WHERE id = $1', [id])
    if (!result.rowCount) return res.status(404).json({ error: 'Not found' })
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

app.delete('/api/admin/inquiries', requireAuth, async (req, res) => {
  const ids = (req.body && req.body.ids) || []
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: 'ids required' })
    return
  }
  try {
    await pool.query('DELETE FROM inquiries WHERE id = ANY($1)', [ids])
    res.json({ ok: true, deleted: ids.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
})

// =====================
// Seed initial portfolio content
// =====================

async function seedPortfolioContent() {
  try {
    const cnt = await pool.query('SELECT count(*) FROM portfolio_content')
    if (Number(cnt.rows[0].count) > 0) return

    const initial = {
      profile: {
        name: 'Lay Mankad',
        handle: '@laymankad',
        headline: 'MSc Computer Science (Full Stack Development)  |  Web Developer  |  UI/UX Enthusiast',
        intro: 'I enjoy building scalable, user-centric web applications that combine thoughtful design, robust functionality and practical problem-solving.',
        location: 'Chennai, Tamil Nadu',
        email: 'laymankad02@gmail.com',
        photo: '/laymp.jpg',
        coverImage: null,
        availability: 'Open to Work',
        availabilityDetails: 'Full Stack · Frontend · Freelance',
        openToWork: true,
      },
      education: [
        { id: 'edu_1', degree: 'MSc Computer Science', field: 'Full Stack Development', institution: 'Pursuing', location: '', dates: 'Present', status: 'Pursuing', details: ['Specializing in Full Stack Development'] },
        { id: 'edu_2', degree: 'Bachelor of Computer Applications (BCA)', field: '', institution: 'GLS University, Ahmedabad', location: 'Ahmedabad', dates: '', status: 'Completed', details: [] },
      ],
      projects: [
        { id: 'proj_1', title: 'Full-Stack Web Development', category: 'Web Applications', description: 'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.', overview: 'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.', problem: 'Need for scalable web applications with clean UI, robust functionality and real-world impact.', features: ['Responsive layouts with Flexbox and Grid', 'Dynamic server scripting with PHP', 'MySQL database integration', 'Cross-browser compatible interfaces'], stack: ['HTML5', 'CSS Grid', 'JavaScript', 'PHP', 'MySQL'], approach: 'Semantic HTML, responsive CSS, and JavaScript for interactive functionality.', image: null, liveDemo: null, sourceCode: null },
        { id: 'proj_2', title: 'Artificial Intelligence Solutions', category: 'AI & Automation', description: 'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.', overview: 'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.', problem: 'Automating repetitive tasks and exploring data-driven decision making with Python.', features: ['Python automation scripts', 'Data analysis workflows', 'Prompt engineering'], stack: ['Python', 'AI Systems', 'Data Analysis', 'GPT Models'], approach: 'Python scripting and object-oriented data structures for practical AI solutions.', image: null, liveDemo: null, sourceCode: null },
      ],
      projectCategories: ['All', 'Web Applications', 'AI & Automation'],
      skills: [
        { id: 'sk_1', name: 'HTML5', category: 'Frontend Development', icon: 'layout' },
        { id: 'sk_2', name: 'CSS3', category: 'Frontend Development', icon: 'palette' },
        { id: 'sk_3', name: 'JavaScript', category: 'Frontend Development', icon: 'braces' },
        { id: 'sk_4', name: 'Responsive Design', category: 'Frontend Development', icon: 'smartphone' },
        { id: 'sk_5', name: 'PHP', category: 'Backend Development', icon: 'server' },
        { id: 'sk_6', name: 'MySQL', category: 'Databases', icon: 'database' },
        { id: 'sk_7', name: 'Python', category: 'Programming Languages', icon: 'terminal' },
        { id: 'sk_8', name: 'Java', category: 'Programming Languages', icon: 'coffee' },
        { id: 'sk_9', name: 'Prompt Engineering', category: 'Professional Skills', icon: 'sparkles' },
        { id: 'sk_10', name: 'Canva Design', category: 'UI/UX and Design', icon: 'pen-tool' },
      ],
      skillCategories: ['Frontend Development', 'Backend Development', 'Databases', 'Programming Languages', 'Development Tools', 'UI/UX and Design', 'Professional Skills'],
      experience: [],
      certificates: [
        { id: 'cert_1', title: 'HTML Certificate', kind: 'technical', image: '/images/htmlcert.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_2', title: 'JavaScript Certificate', kind: 'technical', image: '/images/javascript.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_3', title: 'GPT Certificate', kind: 'technical', image: '/images/gpt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_4', title: 'Prompt Engineering', kind: 'technical', image: '/images/prompt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_5', title: 'Canva Design', kind: 'technical', image: '/images/canva.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_6', title: 'Swami Elocution Award', kind: 'non-technical', image: '/images/swamieloc.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_7', title: 'Skit Performance Award', kind: 'non-technical', image: '/images/skity.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_8', title: 'Poetry Award', kind: 'non-technical', image: '/images/poetry.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_9', title: 'NIMCJ Award 1', kind: 'non-technical', image: '/images/nimcj1.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_10', title: 'NIMCJ Award 2', kind: 'non-technical', image: '/images/nimcj2.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_11', title: 'NCC Achievement', kind: 'non-technical', image: '/images/ncc.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_12', title: 'Marginals Award', kind: 'non-technical', image: '/images/mrgls.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_13', title: 'Monologue Award', kind: 'non-technical', image: '/images/monoy.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_14', title: 'Mime Performance Award', kind: 'non-technical', image: '/images/mimey.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_15', title: 'Leadership Award', kind: 'non-technical', image: '/images/lead.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_16', title: 'Elocution Award', kind: 'non-technical', image: '/images/elocy.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_17', title: 'Debate Shadow Award', kind: 'non-technical', image: '/images/debshad.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
        { id: 'cert_18', title: 'AU Debate Award', kind: 'non-technical', image: '/images/AUDebate.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
      ],
      extracurriculars: [
        { id: 'ex_1', title: 'Elocution', description: 'Confident public speaking with clear diction and persuasive delivery; regularly perform prepared speeches and extemporaneous talks that engage listeners.', media: '/images/elocution.jfif', mediaType: 'image', iconName: null, link: null },
        { id: 'ex_2', title: 'Debate', description: 'Skilled in research, quick rebuttals, and structured argument-building, with experience in competitive and friendly debate formats.', media: '/images/debate.jfif', mediaType: 'image', iconName: null, link: null },
        { id: 'ex_3', title: 'Theatre', description: 'Collaborative actor and stage contributor with practice in character work, stagecraft, and improvisation to bring stories to life.', media: '/images/theatre.jfif', mediaType: 'image', iconName: null, link: null },
        { id: 'ex_4', title: 'Guitar', description: 'Self-taught guitarist who enjoys composing, accompanying vocals, and exploring different musical styles.', media: null, mediaType: 'icon', iconName: 'guitar', link: null },
        { id: 'ex_5', title: 'Poetry Recitation', description: 'Expressive recitations that emphasize rhythm and emotional nuance to connect with audiences.', media: '/images/poetry.jfif', mediaType: 'image', iconName: null, link: null },
      ],
      socialLinks: [
        { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/lay-mankad/', label: 'linkedin.com/in/lay-mankad' },
        { id: 'github', name: 'GitHub', url: 'https://github.com/laymankad', label: 'github.com/laymankad' },
        { id: 'website', name: 'Website', url: 'https://laymankad.example', label: 'laymankad.example' },
      ],
      contactLinks: { email: 'laymankad02@gmail.com', linkedin: 'https://www.linkedin.com/in/lay-mankad/', github: 'https://github.com/laymankad' },
      resume: { url: 'https://drive.google.com/file/d/1i-f2E86Y2Ysx-c6xyBC9mASkRnpljQ7q/view?usp=drivesdk' },
    }

    for (const [key, value] of Object.entries(initial)) {
      await pool.query(
        `INSERT INTO portfolio_content (key, value) VALUES ($1, $2::jsonb) ON CONFLICT DO NOTHING`,
        [key, JSON.stringify(value)]
      )
    }
    console.log('Portfolio content seeded')
  } catch (err) {
    console.error('seed failed:', err.message)
  }
}

// =====================
// Image bucket serving — any non-/api GET path that matches a stored
// image name (e.g. /laymp.jpg, /images/htmlcert.jpg.jpeg) is served
// from Postgres with its stored content type. Placed after all API
// routes and before the JSON 404 so API behaviour is unchanged.
// =====================

const IMAGE_CACHE_MAX_ENTRIES = 40
const IMAGE_CACHE_MAX_BYTES = 16 * 1024 * 1024
const imageCache = new Map() // name -> { data, contentType, etag }
let imageCacheBytes = 0

function cacheImage(name, entry) {
  if (entry.data.length > IMAGE_CACHE_MAX_BYTES) return
  while (imageCache.size >= IMAGE_CACHE_MAX_ENTRIES || imageCacheBytes + entry.data.length > IMAGE_CACHE_MAX_BYTES) {
    const oldest = imageCache.keys().next().value
    if (oldest === undefined) break
    imageCacheBytes -= imageCache.get(oldest).data.length
    imageCache.delete(oldest)
  }
  imageCache.set(name, entry)
  imageCacheBytes += entry.data.length
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  if (req.path.startsWith('/api')) return next()
  const name = sanitizeImageName(req.path)
  if (!name) return next()

  const send = ({ data, contentType, etag }) => {
    res.set('Content-Type', contentType)
    res.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
    res.set('ETag', etag)
    res.set('Content-Length', data.length)
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end()
      return
    }
    res.end(req.method === 'HEAD' ? undefined : data)
  }

  const cached = imageCache.get(name)
  if (cached) {
    send(cached)
    return
  }

  pool.query('SELECT data, content_type FROM images WHERE name = $1', [name])
    .then((result) => {
      if (result.rows.length) {
        const { data, content_type } = result.rows[0]
        const entry = {
          data,
          contentType: content_type,
          etag: `"${createHash('sha1').update(data).digest('hex')}"`,
        }
        cacheImage(name, entry)
        send(entry)
        return
      }
      // Fallback: serve a bundled static file from public/ (local dev).
      readFile(path.join(process.cwd(), 'public', name))
        .then((file) => {
          const ext = path.extname(name).toLowerCase()
          const mime = {
            '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
            '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
            '.jfif': 'image/jpeg', '.ico': 'image/x-icon',
          }[ext] || 'application/octet-stream'
          const entry = {
            data: file,
            contentType: mime,
            etag: `"${createHash('sha1').update(file).digest('hex')}"`,
          }
          cacheImage(name, entry)
          send(entry)
        })
        .catch(() => next())
    })
    .catch((err) => {
      console.error('image serve failed', err)
      next()
    })
})

// =====================
// Unknown routes → JSON 404
// =====================

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// =====================
// Start server
// =====================

seedPortfolioContent().then(() => {
  app.listen(PORT, () => {
    console.log(`API server listening on ${PORT}`)
  })
}).catch((err) => {
  console.error('Failed to start server:', err)
})