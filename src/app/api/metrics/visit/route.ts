import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  getManilaDateKey,
  getSiteVisitStats,
  isLiveVisitsEnabled,
  recordSiteVisit,
} from '@/lib/visits-dal';

export const dynamic = 'force-dynamic';

const BOT_UA_RE =
  /bot|crawler|spider|slurp|bingpreview|headlesschrome|lighthouse|facebookexternalhit|whatsapp|viber|curl|wget|python-requests/i;

const COOKIE_NAME = 'baha_daily_visit';

export async function GET() {
  try {
    const stats = await getSiteVisitStats();
    return NextResponse.json(stats, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[api/metrics/visit GET] failed:', err);
    return NextResponse.json(
      { totalVisits: 0, todayVisits: 0, uniqueVisitors: 0, mode: 'fallback' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request: Request) {
  if (!isLiveVisitsEnabled()) {
    return NextResponse.json(
      { totalVisits: 0, todayVisits: 0, uniqueVisitors: 0, mode: 'fallback' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const userAgent = request.headers.get('user-agent') ?? '';
  if (BOT_UA_RE.test(userAgent)) {
    const stats = await getSiteVisitStats();
    return NextResponse.json(stats, { status: 200 });
  }

  try {
    const today = getManilaDateKey();
    const cookieStore = await cookies();
    const lastVisitDate = cookieStore.get(COOKIE_NAME)?.value;
    const isNewDailyVisitor = lastVisitDate !== today;

    const stats = await recordSiteVisit(isNewDailyVisitor);
    const response = NextResponse.json(stats, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });

    if (isNewDailyVisitor) {
      response.cookies.set(COOKIE_NAME, today, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 2,
      });
    }

    return response;
  } catch (err) {
    console.error('[api/metrics/visit POST] failed:', err);
    return NextResponse.json(
      { totalVisits: 0, todayVisits: 0, uniqueVisitors: 0, mode: 'fallback' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}