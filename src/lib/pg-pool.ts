import 'server-only';
import { Pool } from 'pg';

declare global {
  var __bahaPgPool: Pool | undefined;
}

export function getPgPool(): Pool {
  if (!globalThis.__bahaPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not configured.');
    }

    globalThis.__bahaPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      ssl: process.env.DATABASE_SSL === 'disable' ? false : undefined,
    });
  }

  return globalThis.__bahaPgPool;
}