'use client';

import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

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

function useAnimatedCount(target: number | null, active: boolean, durationMs = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === null || !active) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frameId = 0;

    if (prefersReduced || target === 0) {
      frameId = window.requestAnimationFrame(() => setValue(target));
      return () => window.cancelAnimationFrame(frameId);
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [target, active, durationMs]);

  return value;
}

export function SiteVisitCounter() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<VisitSnapshot | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchVisitSnapshot().then((data) => {
      if (mounted && data) setStats(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animatedTotal = useAnimatedCount(
    stats ? stats.totalVisits : null,
    inView,
    950
  );
  const isLive = stats?.mode === 'live';

  return (
    <div
      ref={cardRef}
      className="group relative overflow-hidden rounded-lg bg-gradient-to-br from-[#0F3566]/90 via-[#0A2548]/95 to-[#061830] border border-surface-teal/35 px-4 py-4 shadow-[0_10px_28px_-12px_rgba(1,183,212,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-surface-teal/70 hover:shadow-[0_16px_36px_-10px_rgba(1,183,212,0.42)]"
    >
      {/* Top glowing hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-surface-teal to-transparent opacity-80"
        aria-hidden="true"
      />

      {/* Ambient shimmer sweep */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent baha-shimmer-sweep"
        aria-hidden="true"
      />

      {/* Drifting dual-layer water waves */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-11 overflow-hidden opacity-25"
        aria-hidden="true"
      >
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-10 baha-wave-slow"
          viewBox="0 0 800 40"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 20C100 5 200 35 300 20C400 5 500 35 600 20C700 5 750 28 800 20V40H0V20Z"
            fill="#01B7D4"
            fillOpacity="0.45"
          />
        </svg>
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-7 baha-wave-fast"
          viewBox="0 0 800 28"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 14C120 26 240 2 360 14C480 26 600 2 720 14C760 18 785 11 800 14V28H0V14Z"
            fill="#1B4FA0"
            fillOpacity="0.7"
          />
        </svg>
      </div>

      {/* Condensed 2-Column Layout */}
      <div className="relative z-10 grid grid-cols-[1.2fr_1fr] items-center gap-3.5">
        {/* Column 1: Telemetry Header, Single LIVE Status & Privacy */}
        <div className="flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-2">
              <span
                className="inline-flex items-end gap-[2.5px] h-3.5 shrink-0"
                aria-hidden="true"
              >
                <span
                  className="w-[3px] h-2 bg-surface-teal baha-signal-bar"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-[3px] h-3.5 bg-surface-teal baha-signal-bar"
                  style={{ animationDelay: '180ms' }}
                />
                <span
                  className="w-[3px] h-2.5 bg-light-primary-container baha-signal-bar"
                  style={{ animationDelay: '360ms' }}
                />
                <span
                  className="w-[3px] h-3 bg-surface-teal baha-signal-bar"
                  style={{ animationDelay: '520ms' }}
                />
              </span>
              <span className="font-label text-label-sm text-light-on-primary tracking-wide whitespace-nowrap">
                Portal Traffic
              </span>
            </div>

            <span className="self-start font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-surface-teal border-b border-surface-teal/60 pb-0.5">
              {isLive ? 'LIVE' : 'SYNC'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-light-primary-container/75 whitespace-nowrap">
            <ShieldCheck
              className="size-3.5 text-surface-teal shrink-0"
              aria-hidden="true"
            />
            <span>Aggregate · No PII</span>
          </span>
        </div>

        {/* Column 2: Single Live Visit Counter */}
        <div className="border-l border-white/15 pl-3.5 flex flex-col items-end justify-center text-right">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-primary-container/75 whitespace-nowrap">
            Total Visits
          </span>
          <span className="font-mono text-3xl font-bold text-light-on-primary tabular-nums tracking-tight leading-none my-1">
            {stats ? animatedTotal.toLocaleString('en-PH') : '—'}
          </span>
          <span className="font-mono text-[10.5px] text-surface-teal/90 whitespace-nowrap">
            All-time
          </span>
        </div>
      </div>
    </div>
  );
}