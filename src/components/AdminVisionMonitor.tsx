'use client';

import { useState } from 'react';
import type { VisionCameraSnapshot } from '@/lib/vision-dal';

interface Props {
  initialCameras: VisionCameraSnapshot[];
}

function statusMeta(status: VisionCameraSnapshot['status']) {
  switch (status) {
    case 'ok':
      return { label: 'ONLINE', ledClass: 'bg-emerald-500', borderClass: 'border-emerald-500/40' };
    case 'low_visibility':
      return { label: 'LOW VISIBILITY', ledClass: 'bg-amber-500', borderClass: 'border-amber-500/50' };
    case 'camera_offline':
      return { label: 'OFFLINE', ledClass: 'bg-red-500', borderClass: 'border-red-500/50' };
    default:
      return { label: 'ERROR', ledClass: 'bg-red-500', borderClass: 'border-red-500/50' };
  }
}

export function AdminVisionMonitor({ initialCameras }: Props) {
  const [cameras, setCameras] = useState<VisionCameraSnapshot[]>(initialCameras);
  const [refreshing, setRefreshing] = useState(false);

  async function refreshReadings() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/vision/readings', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as VisionCameraSnapshot[];
        setCameras(data);
      }
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-light-outline-variant pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-surface-teal">
            CDRRMO Vision Telemetry · Secondary Coverage Layer
          </p>
          <h1 className="font-headline text-2xl font-bold text-light-on-surface mt-1">
            CCTV Flood Monitoring Panel
          </h1>
        </div>

        <button
          type="button"
          onClick={refreshReadings}
          disabled={refreshing}
          className="inline-flex items-center justify-center rounded-sm bg-deep-water px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white hover:bg-deep-water/90 disabled:opacity-60"
        >
          {refreshing ? 'SYNCING...' : 'REFRESH TELEMETRY'}
        </button>
      </div>

      {cameras.length === 0 ? (
        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-6">
          <p className="font-headline font-semibold text-light-on-surface">
            No CCTV telemetry ingested yet
          </p>
          <p className="font-body text-sm text-light-on-surface-variant mt-1">
            Configure <code className="font-mono text-xs">BAHA_PORTAL_INGEST_URL</code> and{' '}
            <code className="font-mono text-xs">BAHA_INGEST_API_KEY</code> in{' '}
            <code className="font-mono text-xs">baha-vision/.env</code> and trigger a camera poll.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {cameras.map((cam) => {
            const meta = statusMeta(cam.status);
            return (
              <article
                key={cam.camera_id}
                className={`rounded-md border ${meta.borderClass} bg-white p-4 shadow-xs flex flex-col gap-3`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-base font-bold text-light-on-surface">
                      {cam.label}
                    </h2>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      {cam.camera_id} · road:{cam.road_id}
                    </p>
                  </div>

                  {/* Static LED-style indicator (no pulse/ping) */}
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-[10px] font-bold tracking-wider text-light-on-surface">
                    <span className={`size-2 rounded-none ${meta.ledClass}`} aria-hidden="true" />
                    {meta.label}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-sm bg-light-surface p-3 border border-light-outline-variant/60">
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant">
                      Depth
                    </span>
                    <span className="font-mono text-lg font-bold text-deep-water">
                      {cam.smoothed_depth_cm !== null ? `${cam.smoothed_depth_cm} cm` : '--'}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant">
                      Confidence
                    </span>
                    <span className="font-mono text-lg font-bold text-deep-water">
                      {Math.round(cam.confidence * 100)}%
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-light-on-surface-variant">
                      Wetted ROI
                    </span>
                    <span className="font-mono text-lg font-bold text-deep-water">
                      {cam.wetted_ratio !== null ? `${Math.round(cam.wetted_ratio * 100)}%` : '--'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-light-outline-variant/60 pt-2">
                  <span className="font-headline font-semibold text-deep-water">
                    {cam.human_scale}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    {new Date(cam.captured_at).toLocaleString('en-PH', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {cam.snapshot_url && (
                  <a
                    href={cam.snapshot_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-sm border border-surface-teal/50 px-3 py-1.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-deep-water hover:bg-surface-teal/10"
                  >
                    View Privacy-Masked Snapshot
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
