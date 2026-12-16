#!/usr/bin/env node
// Migration script to add lockout columns to admins table
import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : undefined,
})

async function migrate() {
  const client = await pool.connect()
  try {
    console.log('Starting migration: Add lockout columns to admins table...')

    // Check if columns already exist
    const checkResult = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'admins' AND column_name IN ('failed_attempts', 'locked_until', 'last_failed_at')
    `)

    const existingColumns = checkResult.rows.map(r => r.column_name)
    console.log('Existing lockout columns:', existingColumns)

    const columnsToAdd = []

    if (!existingColumns.includes('failed_attempts')) {
      columnsToAdd.push('failed_attempts int NOT NULL DEFAULT 0')
    }
    if (!existingColumns.includes('locked_until')) {
      columnsToAdd.push('locked_until timestamptz')
    }
    if (!existingColumns.includes('last_failed_at')) {
      columnsToAdd.push('last_failed_at timestamptz')
    }

    if (columnsToAdd.length === 0) {
      console.log('All columns already exist. Migration not needed.')
      return
    }

    // Add columns
    for (const columnDef of columnsToAdd) {
      const columnName = columnDef.split(' ')[0]
      console.log(`Adding column: ${columnName}`)
      await client.query(`ALTER TABLE admins ADD COLUMN ${columnDef}`)
    }

    console.log('Migration completed successfully!')
  } catch (err) {
    console.error('Migration failed:', err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()