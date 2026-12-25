'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  HeartHandshake,
  Radar,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';

interface CoreValueItem {
  level: string;
  title: string;
  tagline: string;
  inPractice: string;
  gaugeLabel: string;
  accentHex: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  pillClass: string;
  icon: typeof HeartHandshake;
}

const CORE_VALUES: readonly CoreValueItem[] = [
  {
    level: '01',
    title: 'Empathy in Innovation',
    tagline: 'Technology should speak the language of the people it protects.',
    inPractice:
      'Replacing raw millimeter forecasts with instant, human-scale cues like "Abot Tuhod" so any commuter can act in seconds.',
    gaugeLabel: 'HUMAN-SCALE',
    accentHex: '#01B7D4',
    accentBg: 'bg-[#01B7D4]/12',
    accentBorder: 'border-[#01B7D4]/45',
    accentText: 'text-[#0284A8]',
    pillClass: 'bg-[#01B7D4]/15 text-[#036B8A] border-[#01B7D4]/35',
    icon: HeartHandshake,
  },
  {
    level: '02',
    title: 'Proactive Foresight',
    tagline: 'We anticipate crises, not just react to them.',
    inPractice:
      'Delivering hyper-local alerts and safe alternate corridors before fixed-route jeepneys and trimobiles enter flooded chokepoints.',
    gaugeLabel: 'EARLY SIGNAL',
    accentHex: '#F59E0B',
    accentBg: 'bg-[#F59E0B]/12',
    accentBorder: 'border-[#F59E0B]/45',
    accentText: 'text-[#B45309]',
    pillClass: 'bg-[#F59E0B]/15 text-[#92400E] border-[#F59E0B]/35',
    icon: Radar,
  },
  {
    level: '03',
    title: 'Economic Dignity',
    tagline: 'Mobility is directly tied to survival for the financially vulnerable.',
    inPractice:
      'Acting as a daily financial safety net—helping "no work, no pay" earners bypass 30–60 min delays and protect ₱400–₱500 daily wages.',
    gaugeLabel: 'WAGE SHIELD',
    accentHex: '#10B981',
    accentBg: 'bg-[#10B981]/12',
    accentBorder: 'border-[#10B981]/45',
    accentText: 'text-[#047857]',
    pillClass: 'bg-[#10B981]/15 text-[#065F46] border-[#10B981]/35',
    icon: Wallet,
  },
  {
    level: '04',
    title: 'Collective Resilience',
    tagline: 'We bridge citizens and local government against climate challenges.',
    inPractice:
      'Uniting Naga City CDRRMOs, local leaders, and everyday riders on one shared real-time passability picture.',
    gaugeLabel: 'SHARED ACTION',
    accentHex: '#4F46E5',
    accentBg: 'bg-[#4F46E5]/12',
    accentBorder: 'border-[#4F46E5]/45',
    accentText: 'text-[#3730A3]',
    pillClass: 'bg-[#4F46E5]/15 text-[#3730A3] border-[#4F46E5]/35',
    icon: Users,
  },
];

const RULER_TICKS = [10, 8, 12, 8, 14, 8, 10, 8];

export function VisionMissionValues() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const [pinnedLevel, setPinnedLevel] = useState<string | null>(null);
  const [expandAll, setExpandAll] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-gutter-xl lg:py-section bg-gradient-to-b from-light-surface via-[#EEF6FB] to-light-surface overflow-hidden"
    >
      {/* Subtle architectural dot-grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(27, 79, 160, 0.14) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        {/* ================= VISION & MISSION (DUAL-TONE CONTRAST) ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* VISION: Midnight Indigo + Beacon Amber */}
          <article
            className={`lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071936] via-[#0E2E61] to-[#16427A] text-white p-gutter-lg sm:p-gutter-xl border border-[#38BDF8]/25 shadow-[0_20px_50px_-20px_rgba(7,25,54,0.65)] flex flex-col justify-between gap-gutter-lg ${
              visible ? 'baha-reveal-up' : 'opacity-0'
            }`}
          >
            {/* Top Beacon Amber shimmer line */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#F59E0B] via-[#FCD34D] to-[#38BDF8]"
              aria-hidden="true"
            />

            {/* Animated Concentric Lighthouse / Radar Rings */}
            <div
              className="pointer-events-none absolute -top-14 -right-14 size-56 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="absolute size-24 rounded-full border border-[#FCD34D]/35 baha-beacon-ring" />
              <span
                className="absolute size-36 rounded-full border border-[#38BDF8]/30 baha-beacon-ring"
                style={{ animationDelay: '1.1s' }}
              />
              <span
                className="absolute size-48 rounded-full border border-[#38BDF8]/20 baha-beacon-ring"
                style={{ animationDelay: '2.2s' }}
              />
              <span className="size-3 rounded-full bg-[#FCD34D] shadow-[0_0_20px_6px_rgba(252,211,77,0.55)]" />
            </div>

            {/* Subtle drifting ocean crest at base */}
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
                  fill="#38BDF8"
                  fillOpacity="0.4"
                />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B]/15 border border-[#FCD34D]/40 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#FDE68A]">
                  <Compass className="size-3.5 text-[#FCD34D]" aria-hidden="true" />
                  <span>Our Vision</span>
                </span>
                <span className="font-mono text-[11px] text-[#BAE6FD]/70">
                  NORTH STAR
                </span>
              </div>

              <h2 className="font-headline font-bold text-2xl sm:text-3xl leading-snug text-white text-balance">
                A resilient, forward-thinking community where{' '}
                <span className="bg-gradient-to-r from-[#FDE68A] via-[#FCD34D] to-[#38BDF8] bg-clip-text text-transparent">
                  no storm washes away
                </span>{' '}
                a commuter’s safety or daily livelihood.
              </h2>
            </div>

            <div className="relative z-10 pt-gutter-sm border-t border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] text-[#BAE6FD]/85">
              <span>Naga City · Bicol Region FloodTech</span>
              <span className="inline-flex items-center gap-1.5 text-[#FDE68A]">
                <span className="size-1.5 rounded-full bg-[#FCD34D] animate-pulse" aria-hidden="true" />
                <span>Horizon 2026+</span>
              </span>
            </div>
          </article>

          {/* MISSION: Deep Coastal Teal + Safe-Passage Emerald */}
          <article
            style={visible ? { animationDelay: '130ms' } : undefined}
            className={`lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#063642] via-[#0A4F5C] to-[#0D6770] text-white p-gutter-lg sm:p-gutter-xl border border-[#34D399]/30 shadow-[0_20px_50px_-20px_rgba(6,54,66,0.55)] flex flex-col justify-between gap-gutter-lg ${
              visible ? 'baha-reveal-up' : 'opacity-0'
            }`}
          >
            {/* Top Emerald-to-Cyan accent line */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#34D399] via-[#2DD4BF] to-[#01B7D4]"
              aria-hidden="true"
            />

            {/* Animated Safe-Passage Route Trace Background */}
            <svg
              className="pointer-events-none absolute right-0 bottom-0 w-72 h-44 opacity-30"
              viewBox="0 0 320 180"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 156 C 74 156, 78 96, 146 96 C 210 96, 214 42, 304 34"
                stroke="#34D399"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="baha-route-dash"
              />
              <path
                d="M40 174 C 110 140, 148 134, 214 112 C 254 98, 280 76, 314 66"
                stroke="#67E8F9"
                strokeWidth="1.5"
                strokeOpacity="0.6"
                strokeLinecap="round"
                className="baha-route-dash"
                style={{ animationDuration: '9.5s' }}
              />
              <circle cx="146" cy="96" r="4.5" fill="#34D399" />
              <circle cx="304" cy="34" r="5" fill="#67E8F9" />
            </svg>

            <div className="relative z-10 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#10B981]/20 border border-[#34D399]/45 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#A7F3D0]">
                  <ShieldCheck className="size-3.5 text-[#34D399]" aria-hidden="true" />
                  <span>Our Mission</span>
                </span>
                <span className="font-mono text-[11px] text-[#A7F3D0]/75">
                  DAILY EXECUTION
                </span>
              </div>

              <p className="font-body text-base sm:text-lg leading-relaxed text-[#ECFEFF]/95">
                To deliver innovative, real-time flood and disaster responsive solutions that{' '}
                <strong className="font-semibold text-[#6EE7B7]">
                  empower daily wage commuters to travel safely and protect their livelihoods
                </strong>
                , and equip local communities and LGUs with street-level guidance to bypass delays, improve preparedness, and sustain transit operations.
              </p>
            </div>

            {/* Mission Proof Chips */}
            <div className="relative z-10 pt-gutter-sm border-t border-white/10 flex flex-wrap items-center gap-2">
              {['Street-Level Guidance', 'Bypass Delays', 'LGU Preparedness'].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-md bg-white/[0.08] border border-[#6EE7B7]/25 px-2.5 py-1 font-mono text-[11px] text-[#CCFBF1]"
                  >
                    {chip}
                  </span>
                )
              )}
            </div>
          </article>
        </div>

        {/* ================= CORE VALUES: THE 4 FLOOD-GAUGE PILLARS ================= */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                <Sparkles className="size-3.5 text-surface-teal" aria-hidden="true" />
                <span>Core Values · Flood-Gauge Pillars</span>
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Principles built for rising water
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setExpandAll((prev) => !prev);
                setPinnedLevel(null);
              }}
              aria-pressed={expandAll}
              className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 py-1.5 font-label text-label-sm text-light-primary hover:border-surface-teal hover:bg-light-secondary-container/40 transition-colors"
            >
              <span>{expandAll ? 'Interactive Hover Mode' : 'Reveal All in Practice'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {CORE_VALUES.map((item, idx) => {
              const Icon = item.icon;
              const isActive =
                expandAll ||
                hoveredLevel === item.level ||
                pinnedLevel === item.level;

              return (
                <button
                  key={item.level}
                  type="button"
                  aria-expanded={isActive}
                  onMouseEnter={() => setHoveredLevel(item.level)}
                  onMouseLeave={() => setHoveredLevel(null)}
                  onClick={() =>
                    setPinnedLevel((cur) =>
                      cur === item.level ? null : item.level
                    )
                  }
                  style={
                    visible ? { animationDelay: `${220 + idx * 90}ms` } : undefined
                  }
                  className={`group relative text-left overflow-hidden rounded-xl bg-light-surface-container-low border transition-all duration-300 flex flex-col justify-between p-gutter-lg pl-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    visible ? 'baha-reveal-up' : 'opacity-0'
                  } ${
                    isActive
                      ? `${item.accentBorder} -translate-y-1.5 shadow-[0_18px_36px_-18px_rgba(11,36,71,0.28)]`
                      : 'border-light-outline-variant shadow-sm hover:-translate-y-1'
                  }`}
                >
                  {/* Vertical Flood-Gauge Ruler Spine (echoes the BAHA logo) */}
                  <div
                    className="pointer-events-none absolute left-0 inset-y-0 w-4 flex flex-col justify-between py-4 pl-1.5 border-r border-light-outline-variant/40 bg-light-surface/60"
                    aria-hidden="true"
                  >
                    {RULER_TICKS.map((w, tickIdx) => (
                      <span
                        key={tickIdx}
                        className="block h-[2px] rounded-r-full transition-all duration-300"
                        style={{
                          width: `${isActive ? w : Math.max(5, w - 3)}px`,
                          backgroundColor: isActive
                            ? item.accentHex
                            : 'rgba(27, 79, 160, 0.22)',
                          transitionDelay: `${tickIdx * 28}ms`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Rising Animated Liquid Wave Background */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-500 ease-out overflow-hidden ${
                      isActive ? 'h-[62%] opacity-100' : 'h-[14%] opacity-55'
                    }`}
                    aria-hidden="true"
                  >
                    <svg
                      className="absolute top-0 left-0 w-[200%] h-6 baha-wave-slow"
                      viewBox="0 0 800 24"
                      preserveAspectRatio="none"
                      fill="none"
                    >
                      <path
                        d="M0 12C100 2 200 22 300 12C400 2 500 22 600 12C700 2 750 18 800 12V24H0V12Z"
                        fill={item.accentHex}
                        fillOpacity="0.16"
                      />
                    </svg>
                    <div
                      className="absolute inset-x-0 top-5 bottom-0"
                      style={{
                        backgroundColor: item.accentHex,
                        opacity: 0.11,
                      }}
                    />
                  </div>

                  {/* Card Header + Core Copy */}
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center size-10 rounded-lg border transition-transform duration-300 ${
                          item.accentBg
                        } ${item.accentBorder} ${item.accentText} ${
                          isActive ? 'scale-110 baha-float-gentle' : ''
                        }`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider ${item.pillClass}`}
                      >
                        {item.level} · {item.gaugeLabel}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-headline font-bold text-title-md text-light-on-surface leading-snug">
                        {item.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                        {item.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Expandable "In Practice at BAHA" Drawer inside Card */}
                  <div className="relative z-10 mt-4 pt-3 border-t border-light-outline-variant/60">
                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isActive
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <span
                          className={`block font-mono text-[10px] uppercase tracking-wider font-semibold mb-1 ${item.accentText}`}
                        >
                          In Practice at BAHA
                        </span>
                        <p className="font-body text-[12.5px] leading-relaxed text-light-on-surface">
                          {item.inPractice}
                        </p>
                      </div>
                    </div>

                    {!isActive && (
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${item.accentText}`}
                      >
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: item.accentHex }}
                          aria-hidden="true"
                        />
                        <span>Hover or tap gauge</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}