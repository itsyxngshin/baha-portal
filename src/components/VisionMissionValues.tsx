'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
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
    icon: Users,
  },
];

const RULER_TICKS = [10, 8, 12, 8, 14, 8, 10, 8];

export function VisionMissionValues() {
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const [pinnedLevel, setPinnedLevel] = useState<string | null>(null);
  const [expandAll, setExpandAll] = useState(false);

  return (
    <section className="relative py-10 sm:py-gutter-xl lg:py-section bg-gradient-to-b from-light-surface via-[#EEF6FB] to-light-surface overflow-x-clip overflow-y-hidden">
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

      <div className="relative max-w-page mx-auto px-4 sm:px-gutter-md lg:px-page-margin flex flex-col gap-8 sm:gap-gutter-xl">
        {/* ================= VISION & MISSION (DUAL-TONE CONTRAST) ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-gutter-lg items-stretch">
          {/* VISION: Midnight Indigo + Beacon Amber */}
          <article className="lg:col-span-6 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#071936] via-[#0E2E61] to-[#16427A] text-white p-5 sm:p-gutter-xl border border-[#38BDF8]/25 shadow-[0_20px_50px_-20px_rgba(7,25,54,0.65)] flex flex-col justify-between gap-6 sm:gap-gutter-lg baha-reveal-up">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#F59E0B] via-[#FCD34D] to-[#38BDF8]"
              aria-hidden="true"
            />

            <svg
              className="pointer-events-none absolute -top-10 -right-10 size-40 sm:size-52 opacity-25"
              viewBox="0 0 200 200"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="150" cy="50" r="46" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="150" cy="50" r="82" stroke="#38BDF8" strokeWidth="1" />
              <circle cx="150" cy="50" r="118" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.5" />
            </svg>

            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-14 overflow-hidden opacity-25"
              aria-hidden="true"
            >
              <svg
                className="absolute bottom-0 left-0 w-[200%] h-10 sm:h-12 baha-wave-slow"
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

            <div className="relative z-10 flex flex-col gap-4 sm:gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-2 border-l-2 border-[#FCD34D] pl-2.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#FDE68A]">
                  <Compass className="size-3.5 text-[#FCD34D] shrink-0" aria-hidden="true" />
                  <span>Our Vision</span>
                </span>
                <span className="font-mono text-[10.5px] sm:text-[11px] tracking-widest text-[#BAE6FD]/65">
                  01 / NORTH STAR
                </span>
              </div>

              <h2 className="font-headline font-bold text-xl sm:text-2xl lg:text-3xl leading-snug text-white text-balance">
                A resilient, forward-thinking community where{' '}
                <span className="bg-gradient-to-r from-[#FDE68A] via-[#FCD34D] to-[#38BDF8] bg-clip-text text-transparent">
                  no storm washes away
                </span>{' '}
                a commuter’s safety or daily livelihood.
              </h2>
            </div>

            <div className="relative z-10 pt-3 sm:pt-gutter-sm border-t border-white/10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] sm:text-[11px] text-[#BAE6FD]/85">
              <span>Naga City · Bicol Region FloodTech</span>
              <span className="text-[#FDE68A] tracking-wider uppercase">
                Horizon 2026+
              </span>
            </div>
          </article>

          {/* MISSION: Deep Coastal Teal + Safe-Passage Emerald */}
          <article
            style={{ animationDelay: '120ms' }}
            className="lg:col-span-6 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#063642] via-[#0A4F5C] to-[#0D6770] text-white p-5 sm:p-gutter-xl border border-[#34D399]/30 shadow-[0_20px_50px_-20px_rgba(6,54,66,0.55)] flex flex-col justify-between gap-6 sm:gap-gutter-lg baha-reveal-up"
          >
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#34D399] via-[#2DD4BF] to-[#01B7D4]"
              aria-hidden="true"
            />

            <svg
              className="pointer-events-none absolute right-0 bottom-0 w-56 sm:w-72 h-36 sm:h-44 opacity-25 sm:opacity-30"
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

            <div className="relative z-10 flex flex-col gap-4 sm:gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-2 border-l-2 border-[#34D399] pl-2.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#A7F3D0]">
                  <ShieldCheck className="size-3.5 text-[#34D399] shrink-0" aria-hidden="true" />
                  <span>Our Mission</span>
                </span>
                <span className="font-mono text-[10.5px] sm:text-[11px] tracking-widest text-[#A7F3D0]/70">
                  02 / DAILY EXECUTION
                </span>
              </div>

              <p className="font-body text-[15px] sm:text-base lg:text-lg leading-relaxed text-[#ECFEFF]/95">
                To deliver innovative, real-time flood and disaster responsive solutions that{' '}
                <strong className="font-semibold text-[#6EE7B7]">
                  empower daily wage commuters to travel safely and protect their livelihoods
                </strong>
                , and equip local communities and LGUs with street-level guidance to bypass delays, improve preparedness, and sustain transit operations.
              </p>
            </div>

            <div className="relative z-10 pt-3 sm:pt-gutter-sm border-t border-white/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] sm:text-[11px] text-[#CCFBF1]">
              <span>Street-Level Guidance</span>
              <span className="text-[#34D399]/60" aria-hidden="true">/</span>
              <span>Bypass Delays</span>
              <span className="text-[#34D399]/60" aria-hidden="true">/</span>
              <span>LGU Preparedness</span>
            </div>
          </article>
        </div>

        {/* ================= CORE VALUES: THE 4 FLOOD-GAUGE PILLARS ================= */}
        <div className="flex flex-col gap-4 sm:gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-mono-sm uppercase tracking-[0.12em] text-light-primary">
                <span className="w-4 sm:w-5 h-[2px] bg-surface-teal" aria-hidden="true" />
                <Sparkles className="size-3.5 text-surface-teal shrink-0" aria-hidden="true" />
                <span>Core Values · Flood-Gauge Pillars</span>
              </span>
              <h2 className="font-headline text-2xl sm:text-headline-md text-light-on-surface">
                Principles built for rising water
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setExpandAll((prev) => !prev);
                setPinnedLevel(null);
                setHoveredLevel(null);
              }}
              aria-pressed={expandAll}
              className={`w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-control border px-4 py-2.5 sm:py-2 font-label text-label-sm transition-colors cursor-pointer ${
                expandAll
                  ? 'bg-light-primary border-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant border-l-2 border-l-surface-teal text-light-primary hover:border-surface-teal hover:bg-light-secondary-container/40'
              }`}
            >
              <span>{expandAll ? 'Collapse All' : 'Reveal All in Practice'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-gutter-md items-stretch">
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
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setHoveredLevel(item.level);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setHoveredLevel(null);
                  }}
                  onClick={() => {
                    if (expandAll) {
                      setExpandAll(false);
                      setPinnedLevel(item.level);
                    } else {
                      setPinnedLevel((cur) =>
                        cur === item.level ? null : item.level
                      );
                    }
                  }}
                  style={{ animationDelay: `${160 + idx * 70}ms` }}
                  className={`group relative text-left overflow-hidden rounded-xl bg-light-surface-container-low border transition-all duration-300 flex flex-col justify-between p-4 pl-7 sm:p-gutter-lg sm:pl-8 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary baha-reveal-up ${
                    isActive
                      ? `${item.accentBorder} sm:-translate-y-1.5 shadow-[0_18px_36px_-18px_rgba(11,36,71,0.28)]`
                      : 'border-light-outline-variant shadow-sm sm:hover:-translate-y-1'
                  }`}
                >
                  {/* Vertical Flood-Gauge Ruler Spine */}
                  <div
                    className="pointer-events-none absolute left-0 inset-y-0 w-4 flex flex-col justify-between py-4 pl-1.5 border-r border-light-outline-variant/40 bg-light-surface/60"
                    aria-hidden="true"
                  >
                    {RULER_TICKS.map((w, tickIdx) => (
                      <span
                        key={tickIdx}
                        className="block h-[2px] transition-all duration-300"
                        style={{
                          width: `${isActive ? w : Math.max(5, w - 3)}px`,
                          backgroundColor: isActive
                            ? item.accentHex
                            : 'rgba(27, 79, 160, 0.22)',
                          transitionDelay: `${tickIdx * 24}ms`,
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
                        className={`inline-flex items-center justify-center size-10 rounded-lg border transition-transform duration-300 shrink-0 ${
                          item.accentBg
                        } ${item.accentBorder} ${item.accentText} ${
                          isActive ? 'scale-105 sm:scale-110 baha-float-gentle' : ''
                        }`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>

                      <span
                        className={`font-mono text-[10px] sm:text-[10.5px] font-semibold tracking-wider border-b-2 pb-0.5 whitespace-nowrap ${item.accentText}`}
                        style={{ borderColor: `${item.accentHex}70` }}
                      >
                        {item.level} // {item.gaugeLabel}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <h3 className="font-headline font-bold text-base sm:text-title-md text-light-on-surface leading-snug">
                        {item.title}
                      </h3>
                      <p className="font-body text-sm sm:text-body-sm text-light-on-surface-variant leading-relaxed">
                        {item.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Expandable "In Practice at BAHA" Drawer */}
                  <div className="relative z-10 mt-3.5 sm:mt-4 pt-3 border-t border-light-outline-variant/60">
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
                        <p className="font-body text-[13px] sm:text-[12.5px] leading-relaxed text-light-on-surface">
                          {item.inPractice}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      {!isActive ? (
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-[11px] ${item.accentText}`}
                        >
                          <span className="sm:hidden">Tap to view in practice</span>
                          <span className="hidden sm:inline">Hover or tap gauge</span>
                          <ChevronDown className="size-3.5" aria-hidden="true" />
                        </span>
                      ) : (
                        <span
                          className={`sm:hidden inline-flex items-center gap-1 mt-2 font-mono text-[11px] ${item.accentText}`}
                        >
                          <span>Tap to close</span>
                          <ChevronUp className="size-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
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