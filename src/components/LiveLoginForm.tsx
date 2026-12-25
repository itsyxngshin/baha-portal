'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Lock } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { BRAND } from '@/lib/data';
import { BahaLogo } from './BahaLogo';

export function LiveLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setError(result.error.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }

      router.push('/admin/team');
      router.refresh();
    } catch {
      setError('Unable to reach the authentication service. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-light-surface-container-low border border-light-outline-variant rounded-lg overflow-hidden">
      <svg
        className="w-full h-2.5 block"
        viewBox="0 0 448 10"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <rect width="448" height="10" fill="#1B4FA0" />
        <path
          d="M0 5C112 0 224 10 336 5C392 2 420 7 448 4V10H0V5Z"
          fill="#01B7D4"
        />
      </svg>

      <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex items-center gap-3">
          <BahaLogo size="desktop" />
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-none">
              BAHA Team Portal
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {BRAND.organization}
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-light-surface border border-light-error rounded-md p-gutter-sm flex items-start gap-2"
          >
            <AlertCircle
              className="size-4 text-light-error shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span className="font-body text-body-sm text-light-error">
              {error}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="login-email"
              className="font-label text-label-sm text-light-on-surface"
            >
              Official Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@tgcsystems.ph"
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="login-password"
              className="font-label text-label-sm text-light-on-surface"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 12 characters"
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60 transition-colors duration-state-change"
          >
            <Lock className="size-4" aria-hidden="true" />
            <span>{loading ? 'Signing in…' : 'Sign In to CMS & Admin'}</span>
          </button>
        </form>

        <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between text-label-sm">
          <Link
            href="/"
            className="font-label text-light-primary hover:text-deep-water underline underline-offset-2"
          >
            ← Public Portal
          </Link>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            Sign-ins are audited
          </span>
        </div>
      </div>
    </div>
  );
}