import { Pool } from 'pg'
import { randomBytes, scryptSync } from 'crypto'
import dotenv from 'dotenv'

dotenv.config()

const [email, password] = process.argv.slice(2)

if (!email || !password) {
  console.error('Usage: node server/createAdmin.mjs <email> <password>')
  process.exit(1)
}

if (password.length < 8) {
  console.error('Password must be at least 8 characters')
  process.exit(1)
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : undefined,
})

const salt = randomBytes(16).toString('hex')
const password_hash = scryptSync(password, salt, 64).toString('hex')
const id = randomBytes(32).toString('hex')

try {
  await pool.query(
    `INSERT INTO admins (id, email, password_hash, salt, failed_attempts, locked_until, last_failed_at)
     VALUES ($1, $2, $3, $4, 0, NULL, NULL)
     ON CONFLICT (email) DO UPDATE SET password_hash = $3, salt = $4, failed_attempts = 0, locked_until = NULL, last_failed_at = NULL`,
    [id, email, password_hash, salt]
  )
  console.log(`Admin created/updated: ${email}`)
} catch (err) {
  console.error('Failed to create admin:', err.message)
  process.exit(1)
} finally {
  await pool.end()
}
