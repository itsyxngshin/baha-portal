import crypto from 'node:crypto';
import pg from 'pg';
import { hashPassword } from 'better-auth/crypto';

const databaseUrl =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '';
const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
const name = (process.env.ADMIN_NAME ?? '').trim();
const role = (process.env.ADMIN_ROLE ?? 'super_admin').trim();
const password = process.env.ADMIN_PASSWORD ?? '';

const ALLOWED_ROLES = new Set(['super_admin', 'editor', 'ops', 'viewer']);

if (!databaseUrl) throw new Error('DATABASE_URL_UNPOOLED or DATABASE_URL is required.');
if (!email || !name) throw new Error('ADMIN_EMAIL and ADMIN_NAME are required.');
if (!ALLOWED_ROLES.has(role)) throw new Error(`Invalid ADMIN_ROLE: ${role}`);
if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');

const client = new pg.Client({
  connectionString: databaseUrl,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : undefined,
});

await client.connect();
try {
  const existing = await client.query(
    'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
    [email]
  );
  if (existing.rowCount > 0) {
    throw new Error(`Account already exists for ${email}.`);
  }

  const userId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  await client.query('BEGIN');
  try {
    await client.query(
      `INSERT INTO users (id, email, name, role, is_active, email_verified)
       VALUES ($1, $2, $3, $4, TRUE, TRUE)`,
      [userId, email, name, role]
    );
    await client.query(
      `INSERT INTO accounts (id, user_id, account_id, provider_id, password)
       VALUES ($1, $2, $3, 'credential', $4)`,
      [accountId, userId, userId, passwordHash]
    );
    await client.query(
      `INSERT INTO audit_logs (id, actor_email, actor_role, action, entity_type, entity_id, summary, after_state)
       VALUES ($1, 'system-cli', 'super_admin', 'cms.account.create', 'user', $2, $3, $4)`,
      [
        crypto.randomUUID(),
        userId,
        `Bootstrapped ${role} account for ${email}.`,
        JSON.stringify({ email, name, role, via: 'scripts/create-admin.mjs' }),
      ]
    );
    await client.query('COMMIT');
    console.log(`Created ${role} account: ${email} (${userId})`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
} finally {
  await client.end();
}