import { NextResponse } from 'next/server';
import { toNextJsHandler } from 'better-auth/next-js';
import { getAuth } from '@/lib/auth';
import { isLiveDbEnabled } from '@/lib/data-mode';

export const dynamic = 'force-dynamic';

let cachedHandler: ReturnType<typeof toNextJsHandler> | null = null;

function getHandler() {
  if (!cachedHandler) {
    cachedHandler = toNextJsHandler(getAuth());
  }
  return cachedHandler;
}

export async function GET(request: Request) {
  if (!isLiveDbEnabled('auth')) {
    return NextResponse.json(
      { error: 'Live authentication is disabled (DATA_MODE_AUTH=mock).' },
      { status: 503 }
    );
  }
  return getHandler().GET(request);
}

export async function POST(request: Request) {
  if (!isLiveDbEnabled('auth')) {
    return NextResponse.json(
      { error: 'Live authentication is disabled (DATA_MODE_AUTH=mock).' },
      { status: 503 }
    );
  }
  return getHandler().POST(request);
}