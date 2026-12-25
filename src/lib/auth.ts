import 'server-only';
import crypto from 'node:crypto';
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
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
    },
    user: {
      modelName: 'users',
      fields: {
        emailVerified: 'email_verified',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
      },
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'viewer',
          input: false,
        },
        isActive: {
          type: 'boolean',
          required: false,
          defaultValue: true,
          input: false,
          fieldName: 'is_active',
        },
        lastLoginAt: {
          type: 'date',
          required: false,
          input: false,
          fieldName: 'last_login_at',
        },
      },
    },
    session: {
      modelName: 'sessions',
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      fields: {
        userId: 'user_id',
        expiresAt: 'expires_at',
        ipAddress: 'ip_address',
        userAgent: 'user_agent',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
      },
    },
    account: {
      modelName: 'accounts',
      fields: {
        userId: 'user_id',
        accountId: 'account_id',
        providerId: 'provider_id',
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
        idToken: 'id_token',
        accessTokenExpiresAt: 'access_token_expires_at',
        refreshTokenExpiresAt: 'refresh_token_expires_at',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
      },
    },
    verification: {
      modelName: 'verifications',
      fields: {
        expiresAt: 'expires_at',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
      },
    },
    advanced: {
      database: {
        generateId: () => crypto.randomUUID(),
        joins: false,
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const actor = await getActorSnapshot(session.userId);
            if (!actor || !toBool(actor.is_active)) {
              await safeAudit(() =>
                recordAuditEvent({
                  actorUserId: session.userId,
                  actorEmail: actor?.email ?? null,
                  actorRole: actor?.role ?? null,
                  action: 'auth.sign_in_failed',
                  entityType: 'auth',
                  entityId: session.userId,
                  summary: 'Blocked sign-in attempt for inactive or missing account.',
                  ipAddress: session.ipAddress ?? null,
                  userAgent: session.userAgent ?? null,
                })
              );
              return false;
            }
            return { data: session };
          },
          after: async (session) => {
            const actor = await getActorSnapshot(session.userId);
            const now = toDbTimestamp(new Date(), getDbDialect());

            await safeAudit(async () => {
              await dbQuery(sql`
                UPDATE users SET last_login_at = ${now} WHERE id = ${session.userId}
              `);
              await recordAuditEvent({
                actorUserId: session.userId,
                actorEmail: actor?.email ?? null,
                actorRole: actor?.role ?? null,
                action: 'auth.sign_in',
                entityType: 'auth',
                entityId: session.userId,
                summary: `Signed in (${actor?.email ?? session.userId}).`,
                ipAddress: session.ipAddress ?? null,
                userAgent: session.userAgent ?? null,
              });
            });
          },
        },
        delete: {
          before: async (session) => {
            const actor = await getActorSnapshot(session.userId);
            await safeAudit(() =>
              recordAuditEvent({
                actorUserId: session.userId,
                actorEmail: actor?.email ?? null,
                actorRole: actor?.role ?? null,
                action: 'auth.sign_out',
                entityType: 'auth',
                entityId: session.userId,
                summary: `Signed out (${actor?.email ?? session.userId}).`,
                ipAddress: session.ipAddress ?? null,
                userAgent: session.userAgent ?? null,
              })
            );
            return true;
          },
        },
      },
    },
    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        const ipAddress =
          ctx.headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ??
          ctx.headers?.get('x-real-ip') ??
          null;
        const userAgent = ctx.headers?.get('user-agent') ?? null;

        if (ctx.path === '/sign-in/email' && !ctx.context.newSession) {
          const body = ctx.body as Record<string, unknown> | undefined;
          const attemptedEmail =
            typeof body?.email === 'string'
              ? body.email.trim().toLowerCase().slice(0, 160)
              : 'unknown';

          await safeAudit(() =>
            recordAuditEvent({
              actorEmail: attemptedEmail,
              action: 'auth.sign_in_failed',
              entityType: 'auth',
              summary: `Failed sign-in attempt for ${attemptedEmail}.`,
              ipAddress,
              userAgent,
            })
          );
        }

        if (
          ctx.path === '/change-password' &&
          ctx.context.session?.user &&
          !(ctx.context.returned instanceof Error)
        ) {
          const user = ctx.context.session.user;
          await safeAudit(() =>
            recordAuditEvent({
              actorUserId: user.id,
              actorEmail: user.email,
              actorRole:
                typeof (user as Record<string, unknown>).role === 'string'
                  ? String((user as Record<string, unknown>).role)
                  : null,
              action: 'auth.password_change',
              entityType: 'auth',
              entityId: user.id,
              summary: `Password changed for ${user.email}.`,
              ipAddress,
              userAgent,
            })
          );
        }
      }),
    },
    plugins: [nextCookies()],
  });
}

let authInstance: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!authInstance) {
    authInstance = createAuth();
  }
  return authInstance;
}