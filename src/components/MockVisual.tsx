import { Cpu, Layers, Radio } from 'lucide-react';

export type MockVisualVariant = 'sensor' | 'diagram' | 'unit';

const VARIANT_ICONS = {
  sensor: Radio,
  diagram: Layers,
  unit: Cpu,
} as const;

export interface MockVisualProps {
  label: string;
  sublabel: string;
  heightClass?: string;
  variant?: MockVisualVariant;
  badge?: string;
}

export function MockVisual({
  label,
  sublabel,
  heightClass = 'h-48 sm:h-64',
  variant = 'sensor',
  badge = 'MOCK VISUAL',
}: MockVisualProps) {
  const Icon = VARIANT_ICONS[variant];

  return (
    <div
      role="img"
      aria-label={`${label} — ${sublabel}`}
      className={`relative w-full ${heightClass} overflow-hidden bg-linear-to-br from-deep-indigo via-gauge-blue to-surface-teal text-light-on-primary flex flex-col items-center justify-center p-gutter-lg text-center`}
    >
      {/* Top-left placeholder indicator */}
      {badge && (
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 z-10 inline-flex items-center px-2 py-0.5 rounded-sm bg-deep-water/50 border border-white/25 font-mono text-mono-sm text-white/95 tracking-wide"
        >
          {badge}
        </span>
      )}

      {/* Subtle flood-gauge ruler motif (matches Stitch desktop pages) */}
      <svg
        aria-hidden="true"
        className="hidden sm:block absolute right-4 top-5 w-4 h-32 opacity-30 pointer-events-none"
        viewBox="0 0 16 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="2" y1="8" x2="14" y2="8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="6" y1="24" x2="14" y2="24" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="2" y1="40" x2="14" y2="40" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="6" y1="56" x2="14" y2="56" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="2" y1="72" x2="14" y2="72" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="6" y1="88" x2="14" y2="88" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="2" y1="104" x2="14" y2="104" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="6" y1="120" x2="14" y2="120" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Center icon & caption */}
      <div aria-hidden="true" className="relative z-10 flex flex-col items-center gap-gutter-xs max-w-sm">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-deep-water/35 border border-white/30">
          <Icon className="size-6 text-white" />
        </span>
        <span className="font-headline text-title-md text-white text-balance">
          {label}
        </span>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-deep-water/40 font-mono text-mono-sm text-light-secondary-container">
          {sublabel}
        </span>
      </div>

      {/* Layered flood-wave geometry */}
      <svg
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-full h-14 pointer-events-none"
        viewBox="0 0 600 56"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 28C120 4 240 48 360 22C450 4 530 34 600 18V56H0V28Z"
          fill="#FFFFFF"
          fillOpacity="0.14"
        />
        <path
          d="M0 38C150 20 280 50 430 30C510 20 560 40 600 32V56H0V38Z"
          fill="#FFFFFF"
          fillOpacity="0.12"
        />
      </svg>
    </div>
  );
}