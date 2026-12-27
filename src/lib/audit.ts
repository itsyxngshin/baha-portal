import 'server-only';
import crypto from 'node:crypto';
import {
  dbQuery,
  getDbDialect,
  sql,
  toDbTimestamp,
  type DbExecutor,
} from './db';

export type AuditEntityType =
  | 'auth'
  | 'user'
  | 'team_member'
  | 'news_post'
  | 'changelog'
  | 'inquiry'
  | 'system';

export type AuditAction =
  | 'auth.sign_in'
  | 'auth.sign_in_failed'
  | 'auth.sign_out'
  | 'auth.password_change'
  | 'cms.account.create'
  | 'cms.account.update'
  | 'cms.account.role_change'
  | 'cms.account.deactivate'
  | 'cms.team_member.create'
  | 'cms.team_member.update'
  | 'cms.team_member.publish'
  | 'cms.team_member.delete'
  | 'cms.media.upload'
  | 'cms.news.create'
  | 'cms.news.update'
  | 'cms.news.publish'
  | 'cms.news.archive'
  | 'cms.news.delete'
  | 'cms.changelog.create'
  | 'cms.changelog.update'
  | 'cms.changelog.publish'
  | 'cms.changelog.archive'
  | 'cms.changelog.delete'
  | 'inquiry.create'
  | 'inquiry.status_update'
  | 'inquiry.assign'
  | 'inquiry.update'
  | 'inquiry.delete'
  | 'inquiry.export_csv';

const SENSITIVE_KEY_RE =
  /password|secret|token|hash|authorization|cookie|credential/i;

function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 5 || value == null) return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEY_RE.test(key) ? '[REDACTED]' : redactValue(val, depth + 1);
    }
    return out;
  }
  return value;
}

export function hashIpAddress(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const secret = process.env.AUDIT_IP_SALT ?? process.env.BETTER_AUTH_SECRET;
  if (!secret) return null;
  return crypto.createHmac('sha256', secret).update(ip.trim()).digest('hex');
}

export interface AuditEventInput {
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string | null;
  summary: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
}

export async function recordAuditEvent(
  event: AuditEventInput,
  executor?: DbExecutor
): Promise<void> {
  const dialect = executor?.dialect ?? getDbDialect();
  const id = crypto.randomUUID();
  const beforeJson = event.beforeState
    ? JSON.stringify(redactValue(event.beforeState))
    : null;
  const afterJson = event.afterState
    ? JSON.stringify(redactValue(event.afterState))
    : null;
  const summary = event.summary.slice(0, 300);
  const ua = event.userAgent ? event.userAgent.slice(0, 255) : null;
  const ipHash = hashIpAddress(event.ipAddress);
  const createdAt = toDbTimestamp(new Date(), dialect);

  const stmt = sql`
    INSERT INTO audit_logs (
      id, actor_user_id, actor_email, actor_role, action,
      entity_type, entity_id, summary, before_state, after_state,
      ip_hash, user_agent, request_id, created_at
    ) VALUES (
      ${id},
      ${event.actorUserId ?? null},
      ${event.actorEmail ?? null},
      ${event.actorRole ?? null},
      ${event.action},
      ${event.entityType},
      ${event.entityId ?? null},
      ${summary},
      ${beforeJson},
      ${afterJson},
      ${ipHash},
      ${ua},
      ${event.requestId ?? null},
      ${createdAt}
    )
  `;

  if (executor) {
    await executor.query(stmt);
  } else {
    await dbQuery(stmt);
  }
}
