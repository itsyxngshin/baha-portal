import 'server-only';

const EXPECTED_HOSTNAMES = (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

export async function verifyTurnstileToken(token: string, expectedAction: string) {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret || !token || token.length > 2048) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
      signal: controller.signal,
    });
    if (!res.ok) return false;

    const data: { success: boolean; action?: string; hostname?: string } = await res.json();
    if (!data.success || data.action !== expectedAction) return false;

    if (process.env.NODE_ENV === 'production' && EXPECTED_HOSTNAMES.length > 0) {
      return Boolean(data.hostname && EXPECTED_HOSTNAMES.includes(data.hostname));
    }
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

// Neutralizes Excel/Google Sheets formula injection on /admin/inquiries CSV exports
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}