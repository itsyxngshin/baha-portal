'use client';

import { useState } from 'react';
import { SAMPLE_CORRIDORS, type DepthLevel } from '@/lib/data';
import { MockVisual } from './MockVisual';

const PREVIEW_IDS = ['magsaysay', 'panganiban', 'roxas'] as const;

function badgeClasses(level: DepthLevel): string {
  if (level === 'passable') return 'bg-success text-on-success';
  if (level === 'advisory') return 'bg-warning text-on-warning';
  return 'bg-light-error text-light-on-error';
}

export function CorridorPreview() {
  const previewRows = SAMPLE_CORRIDORS.filter((c) =>
    (PREVIEW_IDS as readonly string[]).includes(c.id)
  );
  const [selectedId, setSelectedId] = useState<string>('roxas');
  const active =
    previewRows.find((r) => r.id === selectedId) ?? previewRows[0];

  return (
    <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg overflow-hidden">
      {/* Swap back to next/image once public/images/hero-sensor.webp is ready */}
      <MockVisual
        variant="sensor"
        label="BAHA Street Sensor Node"
        sublabel="Swap: /images/hero-sensor.webp"
        heightClass="h-48 sm:h-64"
      />

      <div className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span
              role="status"
              aria-label="Simulated sample telemetry"
              className="inline-block w-2.5 h-2.5 rounded-full bg-surface-teal"
            />
            <span className="font-headline text-title-md text-light-on-surface">
              Simulated Sample · Naga Corridor
            </span>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {active.updatedAgo}
          </span>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-xs sm:gap-gutter-sm"
          role="group"
          aria-label="Select sample corridor"
        >
          {previewRows.map((row) => {
            const isSelected = row.id === selectedId;
            return (
              <button
                key={row.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(row.id)}
                className={`text-left rounded-control p-gutter-sm flex sm:flex-col items-center sm:items-stretch justify-between gap-gutter-xs border transition-colors duration-state-change ${
                  isSelected
                    ? 'bg-light-surface-container border-light-primary'
                    : 'bg-light-surface border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {row.corridor.split(' · ')[0]}
                </span>
                <div className="flex sm:flex-col items-center sm:items-start gap-2 sm:gap-1">
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {row.depthCm} cm
                  </span>
                  <span
                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-sm font-label text-label-sm ${badgeClasses(row.level)}`}
                  >
                    {row.humanScale}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-control p-gutter-sm sm:p-gutter-md flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-primary">
              Suggested Detour · {active.nodeId}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Est. delay avoided: {active.delaySaved}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface">
            {active.safeRoute}
          </p>
        </div>
      </div>
    </div>
  );
}