import 'server-only';
import crypto from 'node:crypto';

const EXPECTED_HOSTNAMES = (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

export function isTurnstileConfigured(): boolean {
  return Boolean(
    process.env.TURNSTILE_SECRET && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  );
}

export async function verifyTurnstileToken(
  token: string,
  expectedAction: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret || !token || token.length > 2048) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret, response: token }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return false;

    const data: { success: boolean; action?: string; hostname?: string } =
      await res.json();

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

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `BAHA-${year}-${suffix}`;
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

// Per-instance fallback limiter; pair with Vercel Firewall/WAF for multi-region scale
const RATE_LIMIT_MAP = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 5;

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const recent = (RATE_LIMIT_MAP.get(key) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  );

  if (recent.length >= MAX_SUBMISSIONS) {
    RATE_LIMIT_MAP.set(key, recent);
    return false;
  }

  recent.push(now);
  RATE_LIMIT_MAP.set(key, recent);

  if (RATE_LIMIT_MAP.size > 5000) {
    for (const [entryKey, timestamps] of RATE_LIMIT_MAP.entries()) {
      if (timestamps.every((ts) => now - ts >= WINDOW_MS)) {
        RATE_LIMIT_MAP.delete(entryKey);
      }
    }
  }

  return true;
}