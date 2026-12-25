'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { BahaLogo } from './BahaLogo';
import {
  INQUIRY_STATUS_LABELS,
  MOCK_AUTH_KEY,
  downloadFilteredCsv,
  getPackageLabel,
  loadMockInquiries,
  resetMockInquiries,
  updateMockInquiryStatus,
  type MockInquiry,
} from '@/lib/mock-store';
import { INQUIRY_STATUS_VALUES, type InquiryStatus } from '@/lib/schemas';

function formatSubmittedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function sectorBadgeClass(sector: 'public' | 'private'): string {
  return sector === 'public'
    ? 'bg-light-secondary-container text-light-on-secondary-container'
    : 'bg-light-tertiary-container text-light-on-tertiary-container';
}

export function AdminInquiriesDesk() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [operatorEmail, setOperatorEmail] = useState<string>('');
  const [inquiries, setInquiries] = useState<MockInquiry[]>([]);

  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'all' | 'public' | 'private'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [flashBanner, setFlashBanner] = useState<string | null>(null);

  const [selected, setSelected] = useState<MockInquiry | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      const session = window.sessionStorage.getItem(MOCK_AUTH_KEY);
      if (!session) {
        router.replace('/login');
        return;
      }
      setOperatorEmail(session);
    } catch {
      router.replace('/login');
      return;
    }

    setInquiries(loadMockInquiries());
    setHydrated(true);
  }, [router]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [selected]);

  const metrics = useMemo(() => {
    return {
      total: inquiries.length,
      publicCount: inquiries.filter((i) => i.sector === 'public').length,
      activePipeline: inquiries.filter(
        (i) => i.status === 'pilot_scheduled' || i.status === 'proposal_sent'
      ).length,
      beneficiaries: inquiries.reduce(
        (sum, i) => sum + (i.estimatedBeneficiaries || 0),
        0
      ),
    };
  }, [inquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (sectorFilter !== 'all' && item.sector !== sectorFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.organizationName.toLowerCase().includes(q) ||
        item.contactPerson.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.corridorNotes.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, sectorFilter, statusFilter]);

  function handleStatusChange(id: string, nextRaw: string) {
    if (!(INQUIRY_STATUS_VALUES as readonly string[]).includes(nextRaw)) return;
    const nextStatus = nextRaw as InquiryStatus;
    const updated = updateMockInquiryStatus(id, nextStatus);
    setInquiries(updated);
    setSelected((prev) => (prev?.id === id ? { ...prev, status: nextStatus } : prev));
    const target = updated.find((i) => i.id === id);
    if (target) {
      setFlashBanner(
        `Updated ${target.referenceCode} (${target.organizationName}) to "${INQUIRY_STATUS_LABELS[nextStatus]}".`
      );
    }
  }

  function handleResetDemo() {
    const restored = resetMockInquiries();
    setInquiries(restored);
    setSelected(null);
    setFlashBanner('Restored the 6 default mock inquiries in localStorage.');
  }

  function handleExportCsv() {
    downloadFilteredCsv(filtered);
    setFlashBanner(`Exported ${filtered.length} filtered mock record(s) to CSV.`);
  }

  function handleSignOut() {
    try {
      window.sessionStorage.removeItem(MOCK_AUTH_KEY);
    } catch {
      // Ignore storage failures
    }
    router.push('/login');
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Loading mock pipeline desk…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin h-16 lg:h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <BahaLogo size="desktop" />
              <div className="flex flex-col">
                <span className="font-headline text-title-md lg:text-title-lg text-light-on-surface leading-none">
                  BAHA Admin
                </span>
                <span className="font-mono text-mono-sm text-warning leading-tight">
                  Mock Pipeline Desk
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="hidden md:inline font-body text-body-sm text-light-on-surface-variant truncate max-w-[240px]">
              {operatorEmail}
            </span>
            <Link
              href="/presale#inquiry-form"
              className="hidden sm:inline-flex items-center justify-center px-3 py-2 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors"
            >
              + Add via Presale Form
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container transition-colors"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-page w-full mx-auto px-gutter-md lg:px-page-margin py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Page Heading + Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="self-start px-2.5 py-0.5 rounded-sm bg-warning/10 border border-warning/30 text-warning font-mono text-mono-sm">
              MOCK DATA · Stored in browser localStorage only
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
              Presale &amp; Institutional Inquiries
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Preview incoming LGU (LDRRMF) and private enterprise pilot requests submitted through the BAHA portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-control bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container transition-colors"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>Export Filtered CSV</span>
            </button>
          </div>
        </div>

        {/* Toast Banner */}
        {flashBanner && (
          <div
            role="status"
            aria-live="polite"
            className="bg-light-secondary-container border border-surface-teal rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-2 font-body text-body-sm text-light-on-secondary-container">
              <CheckCircle2 className="size-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>{flashBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFlashBanner(null)}
              aria-label="Dismiss notification"
              className="p-1 text-light-on-secondary-container hover:opacity-75"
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
              Active Pilots &amp; Proposals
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

        {/* Search & Filter Bar */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-sm lg:gap-gutter-md">
          <div className="md:col-span-6 relative">
            <Search
              className="size-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search inquiries"
              placeholder="Search reference code, agency, contact, or email…"
              className="w-full rounded-control border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by sector"
              value={sectorFilter}
              onChange={(e) =>
                setSectorFilter(e.target.value as 'all' | 'public' | 'private')
              }
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">All Sectors</option>
              <option value="public">Public Sector (LGU / CDRRMO)</option>
              <option value="private">Private Sector (Enterprise)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by pipeline stage"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | InquiryStatus)
              }
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">All Pipeline Stages</option>
              {INQUIRY_STATUS_VALUES.map((st) => (
                <option key={st} value={st}>
                  {INQUIRY_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <caption className="sr-only">
              Mock BAHA presale and institutional inquiries pipeline
            </caption>
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Reference &amp; Date
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Organization
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Contact
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Package &amp; Reach
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Pipeline Stage
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center font-body text-body-sm text-light-on-surface-variant">
                    No mock inquiries match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-light-surface/70 transition-colors">
                    <td className="px-gutter-md py-4 align-top">
                      <div className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {item.referenceCode}
                      </div>
                      <div className="font-body text-label-sm text-light-on-surface-variant mt-0.5">
                        {formatSubmittedDate(item.createdAt)}
                      </div>
                    </td>
                    <td className="px-gutter-md py-4 align-top">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm font-label text-label-sm mb-1 ${sectorBadgeClass(item.sector)}`}
                      >
                        {item.sector === 'public' ? 'Public / LGU' : 'Private Enterprise'}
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
                        {getPackageLabel(item.packageTier)}
                      </div>
                      <div className="font-mono text-mono-sm text-success tabular-nums mt-0.5">
                        {item.estimatedBeneficiaries.toLocaleString('en-PH')} commuters
                      </div>
                    </td>
                    <td className="px-gutter-md py-4 align-top">
                      <select
                        aria-label={`Pipeline stage for ${item.organizationName}`}
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className="rounded-control border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      >
                        {INQUIRY_STATUS_VALUES.map((st) => (
                          <option key={st} value={st}>
                            {INQUIRY_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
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
          {filtered.length === 0 ? (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
              No mock inquiries match your current filter.
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-sm font-label text-label-sm mb-1 ${sectorBadgeClass(item.sector)}`}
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
                  {item.contactPerson} · {getPackageLabel(item.packageTier)}
                </div>

                <div className="flex items-center justify-between gap-2 pt-gutter-xs border-t border-light-outline-variant">
                  <span className="font-mono text-mono-sm text-success tabular-nums">
                    {item.estimatedBeneficiaries.toLocaleString('en-PH')} reached
                  </span>
                  <select
                    aria-label={`Pipeline stage for ${item.organizationName}`}
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    className="rounded-control border border-light-outline-variant bg-light-surface px-2 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    {INQUIRY_STATUS_VALUES.map((st) => (
                      <option key={st} value={st}>
                        {INQUIRY_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))
          )}
        </div>
      </main>

      {/* Native <dialog> Inspector Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="inspector-org-name"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelected(null);
        }}
        className="baha-modal m-auto w-[calc(100%-2rem)] max-w-xl max-h-[85vh] overflow-y-auto bg-light-surface-container-low border border-light-outline-variant rounded-lg p-0 shadow-lg"
      >
        {selected && (
          <div>
            <svg className="w-full h-2.5 block" viewBox="0 0 576 10" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <rect width="576" height="10" fill="#1B4FA0" />
              <path d="M0 5C144 0 288 10 432 5C504 2 540 7 576 4V10H0V5Z" fill="#01B7D4" />
            </svg>

            <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                <div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {selected.referenceCode}
                  </span>
                  <h2 id="inspector-org-name" className="font-headline text-title-lg sm:text-headline-md text-light-on-surface mt-0.5">
                    {selected.organizationName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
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
                    Sector &amp; Reach
                  </span>
                  <span className="font-headline text-title-md text-light-on-surface block">
                    {selected.sector === 'public' ? 'Public / LGU' : 'Private Enterprise'}
                  </span>
                  <span className="font-mono text-mono-sm text-success block tabular-nums">
                    {selected.estimatedBeneficiaries.toLocaleString('en-PH')} daily commuters
                  </span>
                </div>

                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Selected Package
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {getPackageLabel(selected.packageTier)}
                  </span>
                </div>

                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Procurement / Budget Track
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">
                    {selected.procurementPathway || 'Not specified'}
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
                  onClick={() => setSelected(null)}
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