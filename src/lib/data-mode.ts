export type DataDomain = 'team' | 'news' | 'changelog' | 'inquiries' | 'auth';

const ENV_KEYS: Record<DataDomain, string> = {
  team: 'DATA_MODE_TEAM',
  news: 'DATA_MODE_NEWS',
  changelog: 'DATA_MODE_CHANGELOG',
  inquiries: 'DATA_MODE_INQUIRIES',
  auth: 'DATA_MODE_AUTH',
};

/**
 * Returns true only when that specific slice is opted into live DB mode
 * AND DATABASE_URL is present, keeping mock mode safe on Vercel by default.
 */
export function isLiveDbEnabled(domain: DataDomain): boolean {
  if (!process.env.DATABASE_URL) return false;
  return (process.env[ENV_KEYS[domain]] ?? 'mock').trim().toLowerCase() === 'db';
}