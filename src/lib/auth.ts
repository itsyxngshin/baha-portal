import 'server-only';
import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { createAuthMiddleware } from 'better-auth/api';
import { getPgPool } from './pg-pool';
import { dbQuery, getDbDialect, sql, toBool, toDbTimestamp } from './db';
import { recordAuditEvent } from './audit';

async function getActorSnapshot(userId: string) {
  try {
    const { rows } = await dbQuery<{
      id: string;
      email: string;
      role: string;
      is_active: unknown;
    }>(sql`
      SELECT id, email, role, is_active
      FROM users
      WHERE id = ${userId}
      LIMIT 1
    `);
    return rows[0] ?? null;
  } catch (err) {
    console.error('[auth] actor lookup failed:', err);
    return null;
  }
}

async function safeAudit(fn: () => Promise<void>) {
  try {
    await fn();
  } catch (err) {
    console.error('[audit] auth audit write failed:', err);
  }
}

function createAuth() {
  return betterAuth({
    appName: 'BAHA Portal',
    database: getPgPool(),
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    // ...keep the exact emailAndPassword, user, session, account, verification,
    // advanced, databaseHooks, hooks, and plugins blocks unchanged
  });
}

let authInstance: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
} 