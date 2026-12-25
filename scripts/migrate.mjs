import fs from 'node:fs/promises';
import path from 'node:path';

const rawDialect = (process.env.DB_DIALECT ?? '').trim().toLowerCase();
const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '';
const dialect =
  rawDialect || (databaseUrl.startsWith('mysql') ? 'mysql' : 'postgres');

if (dialect !== 'postgres' && dialect !== 'mysql') {
  throw new Error(`Unsupported DB_DIALECT="${dialect}". Use "postgres" or "mysql".`);
}
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run migrations.');
}

const migrationsDir = path.join(process.cwd(), 'db', 'migrations', dialect);
const runSeed = process.argv.includes('--seed');

async function getSqlFiles() {
  const entries = await fs.readdir(migrationsDir);
  return entries.filter((f) => f.endsWith('.sql')).sort();
}

async function migratePostgres() {
  const { default: pg } = await import('pg');
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: process.env.DATABASE_SSL === 'disable' ? false : undefined,
  });

  await client.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS _schema_migrations (
        filename VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const appliedRes = await client.query('SELECT filename FROM _schema_migrations');
    const applied = new Set(appliedRes.rows.map((r) => r.filename));

    for (const file of await getSqlFiles()) {
      if (applied.has(file)) {
        console.log(`[skip] ${file}`);
        continue;
      }
      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
      console.log(`[apply] postgres/${file}`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO _schema_migrations (filename) VALUES ($1)', [file]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }

    if (runSeed) {
      const seedPath = path.join(process.cwd(), 'db', 'migrations', 'seed', 'postgres_seed.sql');
      console.log('[seed] postgres_seed.sql');
      await client.query(await fs.readFile(seedPath, 'utf8'));
    }
  } finally {
    await client.end();
  }
}

async function migrateMysql() {
  const mysql = await import('mysql2/promise');
  // multipleStatements is enabled strictly in this offline CLI script, never in the runtime app pool
  const conn = await mysql.createConnection({
    uri: databaseUrl,
    multipleStatements: true,
    timezone: 'Z',
    ssl:
      process.env.DATABASE_SSL === 'disable'
        ? undefined
        : process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: true }
          : undefined,
  });

  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS _schema_migrations (
        filename VARCHAR(255) PRIMARY KEY,
        applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [appliedRows] = await conn.query('SELECT filename FROM _schema_migrations');
    const applied = new Set(appliedRows.map((r) => r.filename));

    for (const file of await getSqlFiles()) {
      if (applied.has(file)) {
        console.log(`[skip] ${file}`);
        continue;
      }
      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
      console.log(`[apply] mysql/${file}`);
      // Note: MySQL implicitly commits DDL statements, so keep migration files idempotent
      await conn.query(sql);
      await conn.query('INSERT INTO _schema_migrations (filename) VALUES (?)', [file]);
    }

    if (runSeed) {
      const seedPath = path.join(process.cwd(), 'db', 'migrations', 'seed', 'mysql_seed.sql');
      console.log('[seed] mysql_seed.sql');
      await conn.query(await fs.readFile(seedPath, 'utf8'));
    }
  } finally {
    await conn.end();
  }
}

if (dialect === 'postgres') {
  await migratePostgres();
} else {
  await migrateMysql();
}

console.log('Migrations finished.');