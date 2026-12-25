'use client';

import { useEffect, useState } from 'react';
import { Activity, Eye } from 'lucide-react';

interface VisitSnapshot {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  mode: 'live' | 'fallback';
}

const SESSION_KEY = 'baha_portal_visit_logged_v1';
let sessionFetchPromise: Promise<VisitSnapshot | null> | null = null;

async function fetchVisitSnapshot(): Promise<VisitSnapshot | null> {
  if (sessionFetchPromise) return sessionFetchPromise;

  sessionFetchPromise = (async () => {
    try {
      const alreadyCounted =
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem(SESSION_KEY) === '1';

      if (!alreadyCounted && typeof window !== 'undefined') {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      }

      const res = await fetch('/api/metrics/visit', {
        method: alreadyCounted ? 'GET' : 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      });

      if (!res.ok) return null;
      return (await res.json()) as VisitSnapshot;
    } catch {
      return null;
    }
  })();

  return sessionFetchPromise;
}

export function SiteVisitCounter() {
  const [stats, setStats] = useState<VisitSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    fetchVisitSnapshot().then((data) => {
      if (active && data) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const isLive = stats?.mode === 'live';

  return (
    <div className="rounded-md bg-white/[0.06] border border-surface-teal/30 p-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary-container">
          <Eye className="size-3.5 text-surface-teal" aria-hidden="true" />
          <span>Portal Traffic</span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-surface-teal">
          <span
            className={`size-1.5 rounded-full ${
              isLive ? 'bg-surface-teal' : 'bg-light-primary-container/60'
            }`}
            aria-hidden="true"
          />
          <span>{isLive ? 'Live' : 'Syncing'}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm pt-1">
        <div className="flex flex-col">
          <span className="font-mono text-headline-md text-light-on-primary tabular-nums leading-tight">
            {stats ? stats.totalVisits.toLocaleString('en-PH') : '—'}
          </span>
          <span className="font-body text-[12px] text-light-primary-container/80 mt-0.5">
            Total Site Visits
          </span>
        </div>

        <div className="flex flex-col border-l border-white/10 pl-gutter-sm">
          <span className="font-mono text-headline-md text-surface-teal tabular-nums leading-tight">
            {stats ? stats.todayVisits.toLocaleString('en-PH') : '—'}
          </span>
          <span className="font-body text-[12px] text-light-primary-container/80 mt-0.5">
            Visits Today (PST)
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-light-primary-container/75 font-mono">
        <span className="inline-flex items-center gap-1">
          <Activity className="size-3 text-surface-teal" aria-hidden="true" />
          <span>Aggregate counter · No PII</span>
        </span>
        {isLive && (
          <span className="tabular-nums">
            {stats.uniqueVisitors.toLocaleString('en-PH')} unique
          </span>
        )}
      </div>
    </div>
  );
}