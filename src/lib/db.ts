import 'server-only';
import { getPgPool as getSharedPgPool } from './pg-pool';

export type DbDialect = 'postgres' | 'mysql';

export type SqlParam =
  | string
  | number
  | bigint
  | boolean
  | Date
  | Buffer
  | null;

export interface SqlStatement {
  strings: readonly string[];
  values: readonly (SqlParam | undefined)[];
}

export interface DbResult<T> {
  rows: T[];
  rowCount: number;
}

export interface DbExecutor {
  dialect: DbDialect;
  query<T = Record<string, unknown>>(stmt: SqlStatement): Promise<DbResult<T>>;
}

export function sql(
  strings: TemplateStringsArray,
  ...values: (SqlParam | undefined)[]
): SqlStatement {
  return { strings, values };
}

export function getDbDialect(): DbDialect {
  const raw = (process.env.DB_DIALECT ?? '').trim().toLowerCase();
  if (raw === 'postgres' || raw === 'mysql') return raw;
  const url = process.env.DATABASE_URL ?? '';
  return url.startsWith('mysql') ? 'mysql' : 'postgres';
}

function compile(
  stmt: SqlStatement,
  dialect: DbDialect
): { text: string; values: SqlParam[] } {
  let text = stmt.strings[0] ?? '';
  const values: SqlParam[] = [];
  for (let i = 0; i < stmt.values.length; i += 1) {
    const placeholder = dialect === 'postgres' ? `$${i + 1}` : '?';
    text += placeholder + (stmt.strings[i + 1] ?? '');
    values.push(stmt.values[i] ?? null);
  }
  return { text, values };
}

export function toBool(value: unknown): boolean {
  return value === true || value === 1 || value === '1';
}

export function toJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

export function toIsoString(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export function toDbTimestamp(date: Date, dialect: DbDialect): Date | string {
  if (dialect === 'postgres') return date;
  // MySQL DATETIME(3) accepts 'YYYY-MM-DD HH:MM:SS.mmm' in UTC
  return date.toISOString().replace('T', ' ').replace('Z', '');
}

let mysqlPoolPromise: Promise<import('mysql2/promise').Pool> | null = null;

async function getPgPool() {
  return getSharedPgPool();
}

async function getMysqlPool() {
  if (!mysqlPoolPromise) {
    mysqlPoolPromise = import('mysql2/promise').then((mysql) => {
      const uri = process.env.DATABASE_URL;
      if (!uri) throw new Error('DATABASE_URL is not configured.');
      return mysql.createPool({
        uri,
        connectionLimit: 5,
        timezone: 'Z',
        ssl:
          process.env.DATABASE_SSL === 'disable'
            ? undefined
            : process.env.NODE_ENV === 'production'
              ? { rejectUnauthorized: true }
              : undefined,
      });
    });
  }
  return mysqlPoolPromise;
}

export async function dbQuery<T = Record<string, unknown>>(
  stmt: SqlStatement
): Promise<DbResult<T>> {
  const dialect = getDbDialect();
  const { text, values } = compile(stmt, dialect);

  if (dialect === 'postgres') {
    const pool = await getPgPool();
    const res = await pool.query(text, values);
    return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
  }

  const pool = await getMysqlPool();
  const [result] = await pool.execute(text, values);
  if (Array.isArray(result)) {
    return { rows: result as T[], rowCount: result.length };
  }
  const affected =
    typeof result === 'object' && result !== null && 'affectedRows' in result
      ? Number(result.affectedRows)
      : 0;
  return { rows: [], rowCount: affected };
}

/**
 * Runs a CMS mutation and its audit_logs insert inside a single atomic transaction
 * so a write never commits without an audit entry.
 */
export async function withTransaction<T>(
  fn: (tx: DbExecutor) => Promise<T>
): Promise<T> {
  const dialect = getDbDialect();

  if (dialect === 'postgres') {
    const pool = await getPgPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const tx: DbExecutor = {
        dialect,
        async query<R = Record<string, unknown>>(stmt: SqlStatement) {
          const compiled = compile(stmt, dialect);
          const res = await client.query(compiled.text, compiled.values);
          return { rows: res.rows as R[], rowCount: res.rowCount ?? res.rows.length };
        },
      };
      const out = await fn(tx);
      await client.query('COMMIT');
      return out;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  const pool = await getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const tx: DbExecutor = {
      dialect,
      async query<R = Record<string, unknown>>(stmt: SqlStatement) {
        const compiled = compile(stmt, dialect);
        const [result] = await conn.execute(compiled.text, compiled.values);
        if (Array.isArray(result)) {
          return { rows: result as R[], rowCount: result.length };
        }
        const affected =
          typeof result === 'object' && result !== null && 'affectedRows' in result
            ? Number(result.affectedRows)
            : 0;
        return { rows: [], rowCount: affected };
      },
    };
    const out = await fn(tx);
    await conn.commit();
    return out;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}