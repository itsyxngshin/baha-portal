'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ShieldAlert } from 'lucide-react';
import { BahaLogo } from './BahaLogo';
import { MOCK_AUTH_KEY } from '@/lib/mock-store';
import { BRAND } from '@/lib/data';

const DEMO_ACCOUNTS = [
  { email: BRAND.email, label: 'TGC Admin Desk (Demo)' },
  { email: 'lorie-demo@example.com', label: 'Lorie Andelene Sariba (Demo)' },
  { email: 'adornado-demo@example.com', label: 'Adornado Cabalbag (Demo)' },
  { email: 'clyde-demo@example.com', label: 'Clyde Justine Nate (Demo)' },
];

export function MockLoginCard() {
  const router = useRouter();
  const [selectedEmail, setSelectedEmail] = useState<string>(BRAND.email);

  function handleEnter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      window.sessionStorage.setItem(MOCK_AUTH_KEY, selectedEmail);
    } catch {
      // Proceed for demo preview even if storage is blocked
    }
    router.push('/admin/inquiries');
  }

  return (
    <div className="w-full max-w-md bg-light-surface-container-low border border-light-outline-variant rounded-lg overflow-hidden">
      <svg className="w-full h-2.5 block" viewBox="0 0 448 10" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <rect width="448" height="10" fill="#1B4FA0" />
        <path d="M0 5C112 0 224 10 336 5C392 2 420 7 448 4V10H0V5Z" fill="#01B7D4" />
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

        <div className="bg-light-surface-container border border-warning/40 rounded-md p-gutter-sm flex items-start gap-2">
          <ShieldAlert className="size-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-body-sm text-light-on-surface">
            <strong>Frontend Demo Only:</strong> Uses <code className="font-mono text-mono-sm">sessionStorage</code> with no password or backend auth. Replace with Better Auth before real LGU data enters production.
          </p>
        </div>

        <form onSubmit={handleEnter} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <label htmlFor="demo-account" className="font-label text-label-sm text-light-on-surface">
              Preview Operator Identity
            </label>
            <select
              id="demo-account"
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {DEMO_ACCOUNTS.map((acct) => (
                <option key={acct.email} value={acct.email}>
                  {acct.label} — {acct.email}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water transition-colors duration-state-change"
          >
            <Lock className="size-4" aria-hidden="true" />
            <span>Enter Demo Admin Desk</span>
          </button>
        </form>

        <div className="pt-gutter-sm border-t border-light-outline-variant text-center">
          <Link
            href="/"
            className="font-label text-label-sm text-light-primary hover:text-deep-water underline underline-offset-2"
          >
            ← Back to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
}