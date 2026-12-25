import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { recordAuditEvent } from '@/lib/audit';
import { getAuth } from '@/lib/auth';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { dbQuery, sql, toBool, toDbTimestamp, withTransaction } from '@/lib/db';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB server cap (client resizes to ~40-80 KB)
const ALLOWED_ROLES = new Set(['super_admin', 'editor']);
const ALLOWED_FOLDERS = new Set(['team', 'news']);

function detectImageMime(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: "RIFF"...."WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export async function POST(request: Request) {
  if (!isLiveDbEnabled('auth')) {
    return NextResponse.json(
      { error: 'Live authentication must be enabled to upload media.' },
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
  if (!ALLOWED_ROLES.has(actor.role)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart form payload.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Image must be between 1 byte and 2 MB.' },
      { status: 400 }
    );
  }

  const rawFolder = String(formData.get('folder') ?? 'team').trim().toLowerCase();
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'team';

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedMime = detectImageMime(buffer);
  if (!detectedMime) {
    return NextResponse.json(
      { error: 'Unsupported file format. Upload a JPEG, PNG, or WebP image.' },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const safeName = (file.name || 'portrait.webp')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);

  const ipAddress =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    null;

  try {
    await withTransaction(async (tx) => {
      const now = toDbTimestamp(new Date(), tx.dialect);

      await tx.query(sql`
        INSERT INTO media_assets (
          id, folder, original_name, mime_type, size_bytes, data, uploaded_by_user_id, created_at
        ) VALUES (
          ${id}, ${folder}, ${safeName}, ${detectedMime}, ${buffer.length}, ${buffer}, ${actor.id}, ${now}
        )
      `);

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: 'cms.media.upload',
          entityType: 'team_member',
          entityId: id,
          summary: `Uploaded ${folder} image "${safeName}" (${Math.round(buffer.length / 1024)} KB).`,
          afterState: { id, folder, mimeType: detectedMime, sizeBytes: buffer.length },
          ipAddress,
          userAgent: request.headers.get('user-agent') ?? null,
        },
        tx
      );
    });

    return NextResponse.json(
      {
        id,
        url: `/api/media/${id}`,
        mimeType: detectedMime,
        sizeBytes: buffer.length,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/admin/media/upload] failed:', err);
    return NextResponse.json(
      { error: 'Failed to store uploaded image.' },
      { status: 500 }
    );
  }
}