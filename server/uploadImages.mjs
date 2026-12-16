import { Pool } from 'pg'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, extname, sep } from 'node:path'
import dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : undefined,
})

const CONTENT_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

const publicRoot = join(process.cwd(), 'public')

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

const files = walk(publicRoot).filter((f) => CONTENT_TYPES[extname(f).toLowerCase()])
console.log(`Found ${files.length} image file(s) in public/`)

await pool.query(`CREATE TABLE IF NOT EXISTS images (
  name text PRIMARY KEY,
  content_type text NOT NULL DEFAULT 'application/octet-stream',
  data bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`)

let total = 0
for (const file of files) {
  const name = relative(publicRoot, file).split(sep).join('/')
  const data = readFileSync(file)
  const ct = CONTENT_TYPES[extname(file).toLowerCase()]
  await pool.query(
    `INSERT INTO images (name, content_type, data, updated_at)
     VALUES ($1, $2, $3, now())
     ON CONFLICT (name) DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data, updated_at = now()`,
    [name, ct, data]
  )
  total += data.length
  console.log(`  ${name}  (${ct}, ${(data.length / 1024).toFixed(1)} KB)`)
}

const cnt = await pool.query('SELECT count(*) AS n, sum(octet_length(data)) AS bytes FROM images')
console.log(`images table: ${cnt.rows[0].n} row(s), ${(Number(cnt.rows[0].bytes) / 1024).toFixed(1)} KB total`)
console.log('Uploaded this run:', total, 'bytes')

await pool.end()
