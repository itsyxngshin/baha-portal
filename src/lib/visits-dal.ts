import 'server-only';
import { dbQuery, getDbDialect, sql, toDbTimestamp } from './db';

export interface SiteVisitStats {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  mode: 'live' | 'fallback';
}

export function isLiveVisitsEnabled(): boolean {
  if (!process.env.DATABASE_URL) return false;
  return (process.env.DATA_MODE_VISITS ?? 'db').trim().toLowerCase() !== 'mock';
}

export function getManilaDateKey(date = new Date()): string {
  // en-CA formats reliably as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export async function getSiteVisitStats(): Promise<SiteVisitStats> {
  if (!isLiveVisitsEnabled()) {
    return {
      totalVisits: 0,
      todayVisits: 0,
      uniqueVisitors: 0,
      mode: 'fallback',
    };
  }

  const today = getManilaDateKey();

  const { rows } = await dbQuery<{
    total_visits: string | number | null;
    unique_visitors: string | number | null;
    today_visits: string | number | null;
  }>(sql`
    SELECT
      COALESCE(SUM(total_visits), 0) AS total_visits,
      COALESCE(SUM(unique_visitors), 0) AS unique_visitors,
      COALESCE(SUM(CASE WHEN visit_date = ${today} THEN total_visits ELSE 0 END), 0) AS today_visits
    FROM site_visit_daily
  `);

  const row = rows[0];
  return {
    totalVisits: Number(row?.total_visits ?? 0),
    todayVisits: Number(row?.today_visits ?? 0),
    uniqueVisitors: Number(row?.unique_visitors ?? 0),
    mode: 'live',
  };
}

export async function recordSiteVisit(
  isNewDailyVisitor: boolean
): Promise<SiteVisitStats> {
  if (!isLiveVisitsEnabled()) {
    return {
      totalVisits: 0,
      todayVisits: 0,
      uniqueVisitors: 0,
      mode: 'fallback',
    };
  }

  const dialect = getDbDialect();
  const today = getManilaDateKey();
  const uniqueDelta = isNewDailyVisitor ? 1 : 0;
  const now = toDbTimestamp(new Date(), dialect);

  if (dialect === 'postgres') {
    await dbQuery(sql`
      INSERT INTO site_visit_daily (visit_date, total_visits, unique_visitors, updated_at)
      VALUES (${today}, ${1}, ${uniqueDelta}, ${now})
      ON CONFLICT (visit_date) DO UPDATE SET
        total_visits = site_visit_daily.total_visits + 1,
        unique_visitors = site_visit_daily.unique_visitors + EXCLUDED.unique_visitors,
        updated_at = EXCLUDED.updated_at
    `);
  } else {
    await dbQuery(sql`
      INSERT INTO site_visit_daily (visit_date, total_visits, unique_visitors, updated_at)
      VALUES (${today}, ${1}, ${uniqueDelta}, ${now})
      ON DUPLICATE KEY UPDATE
        total_visits = total_visits + 1,
        unique_visitors = unique_visitors + VALUES(unique_visitors),
        updated_at = VALUES(updated_at)
    `);
  }

  return getSiteVisitStats();
}