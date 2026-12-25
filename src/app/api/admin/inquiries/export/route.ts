import { NextResponse } from 'next/server';
import { recordAuditEvent } from '@/lib/audit';
import { getAuth } from '@/lib/auth';
import { PACKAGES } from '@/lib/data';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { dbQuery, sql, toBool } from '@/lib/db';
import { listInquiries } from '@/lib/inquiries-dal';
import { sanitizeCsvCell } from '@/lib/security';

export const dynamic = 'force-dynamic';

const ALLOWED_EXPORT_ROLES = new Set(['super_admin', 'ops']);

function packageLabel(tier: string): string {
  const found = PACKAGES.find((p) => p.value === tier);
  return found ? `${found.name} (${found.y1PriceLabel})` : tier;
}

export async function GET(request: Request) {
  if (!isLiveDbEnabled('inquiries') || !isLiveDbEnabled('auth')) {
    return NextResponse.json(
      { error: 'Live inquiries export requires DATA_MODE_INQUIRIES=db and DATA_MODE_AUTH=db.' },
      { status: 503 }
    );
  }

  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { rows: userRows } = await dbQuery<{
    id: string;
    email: string;
    role: string;
    is_active: unknown;
  }>(sql`
    SELECT id, email, role, is_active
    FROM users
    WHERE id = ${session.user.id}
    LIMIT 1
  `);

  const actor = userRows[0];
  if (!actor || !toBool(actor.is_active)) {
    return NextResponse.json({ error: 'Account inactive.' }, { status: 401 });
  }
  if (!ALLOWED_EXPORT_ROLES.has(actor.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get('q') ?? '';
  const sector = url.searchParams.get('sector') ?? '';
  const status = url.searchParams.get('status') ?? '';

  const rows = await listInquiries({ search, sector, status, limit: 1000 });

  const ipAddress =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    null;

  await recordAuditEvent({
    actorUserId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: 'inquiry.export_csv',
    entityType: 'inquiry',
    summary: `Exported ${rows.length} inquiry row(s) to CSV.`,
    afterState: {
      rowCount: rows.length,
      filters: { search: search || null, sector: sector || 'all', status: status || 'all' },
    },
    ipAddress,
    userAgent: request.headers.get('user-agent') ?? null,
  });

  const header = [
    'Reference Code',
    'Date Submitted (UTC)',
    'Sector',
    'Organization',
    'Contact Person',
    'Designation',
    'Email',
    'Phone',
    'Package Tier',
    'Est. Beneficiaries',
    'Procurement Pathway',
    'Pipeline Stage',
    'Assigned To',
    'Corridor Notes',
  ];

  const lines = [
    header.map(sanitizeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.referenceCode,
        r.createdAt,
        r.sector === 'public' ? 'Public / LGU' : 'Private Enterprise',
        r.organizationName,
        r.contactPerson,
        r.designation,
        r.email,
        r.phone,
        packageLabel(r.packageTier),
        r.estimatedBeneficiaries,
        r.procurementPathway,
        r.status,
        r.assignedToName ?? 'Unassigned',
        r.corridorNotes,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    ),
  ];

  const csvBody = `\uFEFF${lines.join('\r\n')}`;
  const filename = `baha-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}