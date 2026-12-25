import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from './auth';
import { dbQuery, sql, toBool } from './db';

export type UserRole = 'super_admin' | 'editor' | 'ops' | 'viewer';

export interface VerifiedActor {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  ip: string | null;
  userAgent: string | null;
}

export async function requireRole(
  allowedRoles: readonly UserRole[]
): Promise<VerifiedActor> {
  const reqHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: reqHeaders });
  if (!session?.user?.id) {
    redirect('/login');
  }

  const { rows } = await dbQuery<{
    id: string;
    email: string;
    name: string;
    role: UserRole;
    is_active: unknown;
  }>(sql`
    SELECT id, email, name, role, is_active
    FROM users
    WHERE id = ${session.user.id}
    LIMIT 1
  `);

  const user = rows[0];
  if (!user || !toBool(user.is_active)) {
    redirect('/login');
  }
  if (!allowedRoles.includes(user.role)) {
    redirect('/admin/inquiries?error=forbidden');
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    ip:
      reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      reqHeaders.get('x-real-ip') ??
      null,
    userAgent: reqHeaders.get('user-agent') ?? null,
  };
}