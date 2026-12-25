'use client';

import { useState } from 'react';
import { SAMPLE_CORRIDORS, type DepthLevel } from '@/lib/data';

type FilterValue = 'all' | DepthLevel;

const FILTERS: { value: FilterValue; label: string; shortLabel: string }[] = [
  { value: 'all', label: 'All Corridors', shortLabel: 'All' },
  { value: 'passable', label: 'Passable', shortLabel: 'Passable' },
  { value: 'advisory', label: 'Advisory', shortLabel: 'Advisory' },
  { value: 'restricted', label: 'Restricted', shortLabel: 'Restricted' },
];

function badgeStyle(level: DepthLevel): string {
  if (level === 'passable') return 'bg-success text-on-success';
  if (level === 'advisory') return 'bg-warning text-on-warning';
  return 'bg-light-error text-light-on-error';
}

function forecastStyle(level: DepthLevel): string {
  if (level === 'passable') return 'text-success';
  if (level === 'advisory') return 'text-warning';
  return 'text-light-error';
}

export function CorridorTelemetryTable() {
  const [filter, setFilter] = useState<FilterValue>('all');

  const rows =
    filter === 'all'
      ? SAMPLE_CORRIDORS
      : SAMPLE_CORRIDORS.filter((r) => r.level === filter);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="self-start inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
            Simulated Preview Telemetry (Not Live Data)
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            Naga City pilot corridor telemetry
          </h2>
          <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant text-pretty">
            Illustrative street-level readings showing depth, short-horizon trend, and recommended PUV/dispatch guidance.
          </p>
        </div>

        <div
          className="grid grid-cols-4 md:flex items-center gap-1.5"
          role="group"
          aria-label="Filter corridors by status"
        >
          {FILTERS.map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.value)}
                className={`px-2 md:px-3 py-2 rounded-control font-label text-label-sm transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface'
                }`}
              >
                <span className="md:hidden">{item.shortLabel}</span>
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <caption className="sr-only">
            Simulated sample street-level flood readings across Naga City pilot corridors
          </caption>
          <thead className="bg-light-surface border-b border-light-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                Corridor & Sensor ID
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                Sample Depth
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                Human Scale
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                1-Hr Trend
              </th>
              <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-sm text-light-on-surface-variant">
                Dispatch Guidance
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-gutter-lg py-gutter-md">
                  <div className="font-headline text-title-md text-light-on-surface">
                    {row.corridor}
                  </div>
                  <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {row.nodeId}
                  </div>
                </td>
                <td className="px-gutter-lg py-gutter-md font-mono text-title-md text-light-on-surface tabular-nums">
                  {row.depthCm} cm
                </td>
                <td className="px-gutter-lg py-gutter-md">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label text-label-sm ${badgeStyle(row.level)}`}>
                    {row.humanScale}
                  </span>
                </td>
                <td className={`px-gutter-lg py-gutter-md font-mono text-body-sm tabular-nums ${forecastStyle(row.level)}`}>
                  {row.forecast}
                </td>
                <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface">
                  {row.advisory}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="flex flex-col gap-gutter-sm md:hidden">
        {rows.map((row) => (
          <article
            key={row.id}
            className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                {row.corridor}
              </span>
              <span className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${badgeStyle(row.level)}`}>
                {row.humanScale}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
              <span className={forecastStyle(row.level)}>
                {row.depthCm} cm · {row.forecast}
              </span>
              <span className="text-light-on-surface-variant">{row.nodeId}</span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {row.advisory}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}