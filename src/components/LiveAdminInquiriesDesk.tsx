'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import {
  assignInquiryAction,
  updateInquiryStatusAction,
} from '@/actions/inquiries';
import { InquiryRecordActions } from '@/components/InquiryRecordActions';
import { PACKAGES } from '@/lib/data';
import type {
  AssignableOperator,
  InquiryMetrics,
  LiveInquiryRow,
} from '@/lib/inquiries-dal';
import { INQUIRY_STATUS_VALUES, type InquiryStatus } from '@/lib/schemas';

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  pilot_scheduled: 'Pilot Scheduled',
  proposal_sent: 'Proposal Sent',
  won: 'Won / Deployed',
  archived: 'Archived',
};

function getPackageName(tier: string): string {
  const found = PACKAGES.find((p) => p.value === tier);
  return found ? `${found.name} (${found.y1PriceLabel})` : tier;
}

function formatManilaDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

function sectorBadgeClass(sector: 'public' | 'private'): string {
  return sector === 'public'
    ? 'bg-light-secondary-container text-light-on-secondary-container'
    : 'bg-light-tertiary-container text-light-on-tertiary-container';
}

export function LiveAdminInquiriesDesk({
  inquiries,
  metrics,
  operators,
  initialFilters,
  canMutate,
  canDelete,
}: {
  inquiries: LiveInquiryRow[];
  metrics: InquiryMetrics;
  operators: AssignableOperator[];
  initialFilters: { q: string; sector: string; status: string };
  canMutate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [banner, setBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [selected, setSelected] = useState<LiveInquiryRow | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selected]);

  // Keep open inspector synced after router.refresh()
  useEffect(() => {
    if (!selected) return;
    const latest = inquiries.find((row) => row.id === selected.id);
    if (latest) setSelected(latest);
  }, [inquiries, selected]);

  function handleNativeClose() {
    setSelected(null);
    triggerRef.current?.focus();
  }

  function handleStatusChange(id: string, nextStatus: string) {
    startTransition(async () => {
      const res = await updateInquiryStatusAction(id, nextStatus);
      setBanner(res);
      router.refresh();
    });
  }

  function handleAssignChange(id: string, userId: string) {
    startTransition(async () => {
      const res = await assignInquiryAction(id, userId);
      setBanner(res);
      router.refresh();
    });
  }

  const exportParams = new URLSearchParams();
  if (initialFilters.q) exportParams.set('q', initialFilters.q);
  if (initialFilters.sector) exportParams.set('sector', initialFilters.sector);
  if (initialFilters.status) exportParams.set('status', initialFilters.status);
  const exportHref = `/api/admin/inquiries/export${
    exportParams.toString() ? `?${exportParams.toString()}` : ''
  }`;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Heading + Export */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="self-start px-2.5 py-0.5 rounded-sm bg-success/10 border border-success/30 text-success font-mono text-mono-sm">
            LIVE DATABASE · Neon PostgreSQL
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
            Presale & Institutional Inquiries
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Manage incoming LGU (LDRRMF) and private enterprise pilot requests. All updates and exports are written to the audit log.
          </p>
        </div>

        {canMutate && (
          <a
            href={exportHref}
            className="self-start md:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
          >
            <Download className="size-4" aria-hidden="true" />
            <span>Export Filtered CSV</span>
          </a>
        )}
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          role={banner.ok ? 'status' : 'alert'}
          aria-live="polite"
          className={`rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm border ${
            banner.ok
              ? 'bg-light-secondary-container border-surface-teal text-light-on-secondary-container'
              : 'bg-light-surface border-light-error text-light-error'
          }`}
        >
          <div className="flex items-center gap-2 font-body text-body-sm">
            {banner.ok ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="p-1 hover:opacity-75"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
        <div className="bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-md lg:p-gutter-lg">
          <span className="font-label text-label-sm text-light-on-surface-variant block">
            Total Inquiries
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums mt-1 block">
            {metrics.total.toLocaleString('en-PH')}
          </span>
        </div>
        <div className="bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-gauge-blue rounded-md p-gutter-md lg:p-gutter-lg">
          <span className="font-label text-label-sm text-light-on-surface-variant block">
            Public Sector (LGU / CDRRMO)
          </span>
          <span className="font-mono text-headline-md text-light-primary tabular-nums mt-1 block">
            {metrics.publicCount.toLocaleString('en-PH')}
          </span>
        </div>
        <div className="bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-warning rounded-md p-gutter-md lg:p-gutter-lg">
          <span className="font-label text-label-sm text-light-on-surface-variant block">
            Active Pilots & Proposals
          </span>
          <span className="font-mono text-headline-md text-warning tabular-nums mt-1 block">
            {metrics.activePipeline.toLocaleString('en-PH')}
          </span>
        </div>
        <div className="bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-success rounded-md p-gutter-md lg:p-gutter-lg">
          <span className="font-label text-label-sm text-light-on-surface-variant block">
            Total Commuters Covered
          </span>
          <span className="font-mono text-headline-md text-success tabular-nums mt-1 block">
            {metrics.beneficiaries.toLocaleString('en-PH')}
          </span>
        </div>
      </div>

      {/* Server-Backed Search & Filter Bar */}
      <form
        method="GET"
        className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-sm lg:gap-gutter-md"
      >
        <div className="md:col-span-5 relative">
          <Search
            className="size-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={initialFilters.q}
            aria-label="Search inquiries"
            placeholder="Reference code, agency, contact, or email…"
            className="w-full rounded-control border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div className="md:col-span-2">
          <select
            name="sector"
            defaultValue={initialFilters.sector}
            aria-label="Filter by sector"
            className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-sm text-light-on-surface"
          >
            <option value="">All Sectors</option>
            <option value="public">Public / LGU</option>
            <option value="private">Private Enterprise</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            name="status"
            defaultValue={initialFilters.status}
            aria-label="Filter by pipeline stage"
            className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-sm text-light-on-surface"
          >
            <option value="">All Pipeline Stages</option>
            {INQUIRY_STATUS_VALUES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 px-3 py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
          >
            Filter
          </button>
        </div>
      </form>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <caption className="sr-only">
            Live BAHA presale and institutional inquiries pipeline
          </caption>
          <thead className="bg-light-surface border-b border-light-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Reference & Date (PST)
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Organization
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Contact
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Package & Reach
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Stage & Owner
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant text-right">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {inquiries.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center font-body text-body-sm text-light-on-surface-variant"
                >
                  No presale inquiries match your current filter.
                </td>
              </tr>
            ) : (
              inquiries.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-light-surface/70 transition-colors"
                >
                  <td className="px-gutter-md py-4 align-top">
                    <div className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {item.referenceCode}
                    </div>
                    <div className="font-body text-label-sm text-light-on-surface-variant mt-0.5">
                      {formatManilaDate(item.createdAt)}
                    </div>
                  </td>
                  <td className="px-gutter-md py-4 align-top">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-sm font-label text-label-sm mb-1 ${sectorBadgeClass(
                        item.sector
                      )}`}
                    >
                      {item.sector === 'public'
                        ? 'Public / LGU'
                        : 'Private Enterprise'}
                    </span>
                    <div className="font-headline text-title-md text-light-on-surface">
                      {item.organizationName}
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant">
                      {item.procurementPathway || 'Not specified'}
                    </div>
                  </td>
                  <td className="px-gutter-md py-4 align-top">
                    <div className="font-body text-body-sm text-light-on-surface font-medium">
                      {item.contactPerson}
                    </div>
                    <div className="font-body text-label-sm text-light-on-surface-variant">
                      {item.designation}
                    </div>
                    <a
                      href={`mailto:${item.email}`}
                      className="font-body text-label-sm text-light-primary hover:underline"
                    >
                      {item.email}
                    </a>
                  </td>
                  <td className="px-gutter-md py-4 align-top">
                    <div className="font-body text-body-sm text-light-on-surface">
                      {getPackageName(item.packageTier)}
                    </div>
                    <div className="font-mono text-mono-sm text-success tabular-nums mt-0.5">
                      {item.estimatedBeneficiaries.toLocaleString('en-PH')}{' '}
                      commuters
                    </div>
                  </td>
                  <td className="px-gutter-md py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <select
                        aria-label={`Pipeline stage for ${item.organizationName}`}
                        disabled={!canMutate || isPending}
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value)
                        }
                        className="rounded-control border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface disabled:opacity-60"
                      >
                        {INQUIRY_STATUS_VALUES.map((st) => (
                          <option key={st} value={st}>
                            {STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`Assigned operator for ${item.organizationName}`}
                        disabled={!canMutate || isPending}
                        value={item.assignedToUserId ?? ''}
                        onChange={(e) =>
                          handleAssignChange(item.id, e.target.value)
                        }
                        className="rounded-control border border-light-outline-variant bg-light-surface px-2.5 py-1 font-body text-label-sm text-light-on-surface-variant disabled:opacity-60"
                      >
                        <option value="">Unassigned</option>
                        {operators.map((op) => (
                          <option key={op.id} value={op.id}>
                            {op.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-gutter-md py-4 align-top text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        triggerRef.current = e.currentTarget;
                        setSelected(item);
                      }}
                      className="px-3 py-1.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Stacked Cards */}
      <div className="flex flex-col gap-gutter-sm lg:hidden">
        {inquiries.length === 0 ? (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
            No presale inquiries match your current filter.
          </div>
        ) : (
          inquiries.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-sm font-label text-label-sm mb-1 ${sectorBadgeClass(
                      item.sector
                    )}`}
                  >
                    {item.sector === 'public' ? 'Public / LGU' : 'Private'}
                  </span>
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    {item.organizationName}
                  </h2>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {item.referenceCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setSelected(item);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-sm"
                >
                  Inspect
                </button>
              </div>

              <div className="font-body text-body-sm text-light-on-surface-variant">
                {item.contactPerson} · {getPackageName(item.packageTier)}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-gutter-xs border-t border-light-outline-variant">
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  {item.estimatedBeneficiaries.toLocaleString('en-PH')} reached
                </span>
                <select
                  aria-label={`Pipeline stage for ${item.organizationName}`}
                  disabled={!canMutate || isPending}
                  value={item.status}
                  onChange={(e) => handleStatusChange(item.id, e.target.value)}
                  className="rounded-control border border-light-outline-variant bg-light-surface px-2 py-1 font-label text-label-sm text-light-on-surface disabled:opacity-60"
                >
                  {INQUIRY_STATUS_VALUES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Native <dialog> Inspector */}
      <dialog
        ref={dialogRef}
        aria-labelledby="live-inspector-org"
        onClose={handleNativeClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="baha-modal m-auto w-[calc(100%-2rem)] max-w-xl max-h-[85vh] overflow-y-auto bg-light-surface-container-low border border-light-outline-variant rounded-lg p-0 shadow-lg"
      >
        {selected && (
          <div>
            <svg
              className="w-full h-2.5 block"
              viewBox="0 0 576 10"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <rect width="576" height="10" fill="#1B4FA0" />
              <path
                d="M0 5C144 0 288 10 432 5C504 2 540 7 576 4V10H0V5Z"
                fill="#01B7D4"
              />
            </svg>

            <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                <div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {selected.referenceCode}
                  </span>
                  <h2
                    id="live-inspector-org"
                    className="font-headline text-title-lg sm:text-headline-md text-light-on-surface mt-0.5"
                  >
                    {selected.organizationName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  aria-label="Close inquiry details"
                  className="p-2 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md text-body-sm">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Contact Person
                  </span>
                  <span className="font-headline text-title-md text-light-on-surface block">
                    {selected.contactPerson}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant block">
                    {selected.designation}
                  </span>
                  {selected.phone && (
                    <span className="font-mono text-mono-sm text-light-on-surface-variant block mt-0.5 tabular-nums">
                      {selected.phone}
                    </span>
                  )}
                </div>

                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Sector & Reach
                  </span>
                  <span className="font-headline text-title-md text-light-on-surface block">
                    {selected.sector === 'public'
                      ? 'Public / LGU'
                      : 'Private Enterprise'}
                  </span>
                  <span className="font-mono text-mono-sm text-success block tabular-nums">
                    {selected.estimatedBeneficiaries.toLocaleString('en-PH')}{' '}
                    daily commuters
                  </span>
                </div>

                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Selected Package
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {getPackageName(selected.packageTier)}
                  </span>
                </div>

                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Owner & Pathway
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface block">
                    {selected.assignedToName ?? 'Unassigned'}
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant block">
                    {selected.procurementPathway || 'Pathway not specified'}
                  </span>
                </div>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Priority Corridors / Notes
                </span>
                <p className="font-body text-body-sm text-light-on-surface whitespace-pre-line">
                  {selected.corridorNotes || 'No additional corridor notes provided.'}
                </p>
              </div>

              {canMutate && (
                <InquiryRecordActions
                  key={selected.id}
                  inquiry={selected}
                  canDelete={canDelete}
                  onSaved={(res) => {
                    setBanner(res);
                    router.refresh();
                  }}
                  onDeleted={(res) => {
                    dialogRef.current?.close();
                    setSelected(null);
                    setBanner(res);
                    router.refresh();
                  }}
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    `BAHA FloodTech Proposal — Ref: ${selected.referenceCode}`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
                >
                  <span>Reply via Email</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="px-gutter-md py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
