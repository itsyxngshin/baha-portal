import { NextResponse } from 'next/server';
import { dbQuery, sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return new NextResponse('Not Found', { status: 404 });
  }

  try {
    const { rows } = await dbQuery<{
      mime_type: string;
      data: Buffer | Uint8Array;
    }>(sql`
      SELECT mime_type, data
      FROM media_assets
      WHERE id = ${id}
      LIMIT 1
    `);

    const asset = rows[0];
    if (!asset) {
      return new NextResponse('Not Found', { status: 404 });
    }

    const bytes = new Uint8Array(
      Buffer.isBuffer(asset.data) ? asset.data : Buffer.from(asset.data)
    );

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': asset.mime_type,
        'Content-Length': String(bytes.byteLength),
        'Content-Disposition': 'inline',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('[api/media GET] failed:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}