'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock, ShieldCheck, Users } from 'lucide-react';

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

function useAnimatedCount(target: number | null, active: boolean, durationMs = 950) {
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
      // Cubic ease-out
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

  const animatedTotal = useAnimatedCount(stats ? stats.totalVisits : null, inView, 1000);
  const animatedToday = useAnimatedCount(stats ? stats.todayVisits : null, inView, 850);
  const animatedUnique = useAnimatedCount(stats ? stats.uniqueVisitors : null, inView, 900);

  const isLive = stats?.mode === 'live';

  return (
    <div
      ref={cardRef}
      className="group relative overflow-hidden rounded-lg bg-gradient-to-br from-[#0F3566]/90 via-[#0A2548]/95 to-[#061830] border border-surface-teal/35 p-gutter-md shadow-[0_10px_28px_-12px_rgba(1,183,212,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-surface-teal/70 hover:shadow-[0_16px_36px_-10px_rgba(1,183,212,0.42)]"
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

      {/* Drifting dual-layer FloodTech water waves at bottom */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden opacity-25"
        aria-hidden="true"
      >
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-12 baha-wave-slow"
          viewBox="0 0 800 48"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 24C100 6 200 42 300 24C400 6 500 42 600 24C700 6 750 32 800 24V48H0V24Z"
            fill="#01B7D4"
            fillOpacity="0.45"
          />
        </svg>
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-9 baha-wave-fast"
          viewBox="0 0 800 36"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 18C120 34 240 2 360 18C480 34 600 2 720 18C760 23 785 15 800 18V36H0V18Z"
            fill="#1B4FA0"
            fillOpacity="0.7"
          />
        </svg>
      </div>

      {/* Card Content */}
      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header: animated telemetry bars + pulsing LIVE pill */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span
              className="inline-flex items-end gap-[2.5px] h-3.5"
              aria-hidden="true"
            >
              <span
                className="w-[3px] h-2 rounded-full bg-surface-teal baha-signal-bar"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="w-[3px] h-3.5 rounded-full bg-surface-teal baha-signal-bar"
                style={{ animationDelay: '180ms' }}
              />
              <span
                className="w-[3px] h-2.5 rounded-full bg-light-primary-container baha-signal-bar"
                style={{ animationDelay: '360ms' }}
              />
              <span
                className="w-[3px] h-3 rounded-full bg-surface-teal baha-signal-bar"
                style={{ animationDelay: '520ms' }}
              />
            </span>
            <span className="font-label text-label-sm text-light-on-primary tracking-wide">
              Portal Traffic
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-teal/15 border border-surface-teal/40 px-2.5 py-0.5 font-mono text-[11px] text-surface-teal">
            <span className="relative flex size-2" aria-hidden="true">
              {isLive && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-surface-teal opacity-75 animate-ping" />
              )}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  isLive ? 'bg-surface-teal' : 'bg-light-primary-container/60'
                }`}
              />
            </span>
            <span>{isLive ? 'LIVE' : 'SYNC'}</span><span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-surface-teal border-b border-surface-teal/60 pb-0.5">
                {isLive ? 'LIVE' : 'SYNC'}
            </span>
          </span>
        </div>

        {/* Hero Metric: Total Site Visits */}
        <div className="flex items-baseline justify-between gap-3 rounded-md bg-white/[0.05] border border-white/10 px-3.5 py-3">
          <div className="flex flex-col">
            <span className="font-mono text-[11px] uppercase tracking-wider text-light-primary-container/75">
              Total Site Visits
            </span>
            <span className="font-mono text-3xl font-bold text-light-on-primary tabular-nums tracking-tight mt-0.5">
              {stats ? animatedTotal.toLocaleString('en-PH') : '—'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-surface-teal/90 whitespace-nowrap">
            All-time
          </span>
        </div>

        {/* Two Balanced Sub-Stat Tiles */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-md bg-white/[0.04] border border-white/10 px-3 py-2.5 flex flex-col gap-0.5 transition-colors group-hover:bg-white/[0.07]">
            <span className="inline-flex items-center gap-1 font-body text-[11px] text-light-primary-container/80 whitespace-nowrap">
              <Clock className="size-3 text-surface-teal shrink-0" aria-hidden="true" />
              <span>Today (PST)</span>
            </span>
            <span className="font-mono text-xl font-semibold text-surface-teal tabular-nums leading-tight">
              {stats ? animatedToday.toLocaleString('en-PH') : '—'}
            </span>
          </div>

          <div className="rounded-md bg-white/[0.04] border border-white/10 px-3 py-2.5 flex flex-col gap-0.5 transition-colors group-hover:bg-white/[0.07]">
            <span className="inline-flex items-center gap-1 font-body text-[11px] text-light-primary-container/80 whitespace-nowrap">
              <Users className="size-3 text-surface-teal shrink-0" aria-hidden="true" />
              <span>Unique</span>
            </span>
            <span className="font-mono text-xl font-semibold text-light-on-primary tabular-nums leading-tight">
              {stats ? animatedUnique.toLocaleString('en-PH') : '—'}
            </span>
          </div>
        </div>

        {/* Clean Single-Line Privacy Footer */}
        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-mono text-light-primary-container/75">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <ShieldCheck className="size-3.5 text-surface-teal shrink-0" aria-hidden="true" />
            <span>Aggregate counter · No PII</span>
          </span>
        </div>
      </div>
    </div>
  );
}