'use client';

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  submitPresaleInquiryAction,
  type PresaleActionState,
} from '@/actions/inquiries';
import { ADDON_STATION, BRAND, PACKAGES } from '@/lib/data';
import { createMockInquiry, getPackageLabel } from '@/lib/mock-store';
import { presaleFormSchema, type PresaleFormInput } from '@/lib/schemas';
import { TurnstileWidget } from './TurnstileWidget';

const INITIAL_STATE: PresaleActionState = { status: 'idle' };

const PACKAGE_Y1_COST: Record<string, number> = {
  'pilot-poc': 75_000,
  'starter-1': 350_000,
  'standard-3': 690_000,
  'citywide-5': 980_000,
};

function formatPhp(value: number): string {
  return `₱${Math.round(value).toLocaleString('en-PH')}`;
}

export function PresaleInteractive({
  liveMode = false,
  turnstileSiteKey,
  nonce,
}: {
  liveMode?: boolean;
  turnstileSiteKey?: string;
  nonce?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [liveState, formAction, isPending] = useActionState(
    submitPresaleInquiryAction,
    INITIAL_STATE
  );
  const [mockState, setMockState] = useState<PresaleActionState>(INITIAL_STATE);

  const [sector, setSector] = useState<'public' | 'private'>('public');
  const [packageTier, setPackageTier] =
    useState<PresaleFormInput['packageTier']>('standard-3');
  const [beneficiaries, setBeneficiaries] = useState<number>(5000);
  const [eventsPerYear, setEventsPerYear] = useState<number>(8);
  const [dailyWage, setDailyWage] = useState<number>(BRAND.defaultDailyWagePhp);
  const [avoidancePct, setAvoidancePct] = useState<number>(25);

  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);

  const handleTokenChange = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  useEffect(() => {
    if (!liveMode || liveState.status === 'idle') return;
    setResetSignal((n) => n + 1);
    if (liveState.status === 'success') {
      formRef.current?.reset();
    }
  }, [liveMode, liveState]);

  const feedback = liveMode ? liveState : mockState;

  const grossExposure = beneficiaries * eventsPerYear * dailyWage;
  const illustrativeAvoidedLoss = grossExposure * (avoidancePct / 100);
  const selectedCost = PACKAGE_Y1_COST[packageTier] ?? 690_000;
  const ratio = selectedCost > 0 ? illustrativeAvoidedLoss / selectedCost : 0;

  function handleMockSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const parsed = presaleFormSchema.safeParse({
      sector,
      organizationName: fd.get('organizationName'),
      contactPerson: fd.get('contactPerson'),
      designation: fd.get('designation'),
      email: fd.get('email'),
      phone: fd.get('phone') ?? '',
      packageTier,
      estimatedBeneficiaries: fd.get('estimatedBeneficiaries'),
      procurementPathway: fd.get('procurementPathway') ?? '',
      corridorNotes: fd.get('corridorNotes') ?? '',
      privacyConsent: fd.get('privacyConsent') === 'on',
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setMockState({
        status: 'error',
        message: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const record = createMockInquiry({
      sector: parsed.data.sector,
      organizationName: parsed.data.organizationName,
      contactPerson: parsed.data.contactPerson,
      designation: parsed.data.designation,
      email: parsed.data.email,
      phone: parsed.data.phone,
      packageTier: parsed.data.packageTier,
      estimatedBeneficiaries: parsed.data.estimatedBeneficiaries,
      procurementPathway: parsed.data.procurementPathway,
      corridorNotes: parsed.data.corridorNotes,
    });

    form.reset();
    setMockState({
      status: 'success',
      referenceCode: record.referenceCode,
      organizationName: record.organizationName,
      packageLabel: getPackageLabel(record.packageTier),
    });
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* v2.0 Packages Grid */}
      <div id="packages" className="flex flex-col gap-gutter-lg scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm text-light-primary">
              Bundled IoT + SaaS Packages (v2.0)
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              All-in hardware, telemetry platform & support
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {ADDON_STATION.name}: {ADDON_STATION.y1Price} + {ADDON_STATION.renewal}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {PACKAGES.map((pkg) => {
            const isSelected = packageTier === pkg.value;
            return (
              <article
                key={pkg.value}
                className={`h-full bg-light-surface-container-low rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md border ${
                  pkg.recommended || isSelected
                    ? 'border-2 border-light-primary'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {pkg.name}
                    </h3>
                    {pkg.recommended && (
                      <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        Flagship
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-headline-md text-light-primary tabular-nums">
                      {pkg.y1PriceLabel}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {pkg.stationsLabel}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {pkg.renewalLabel}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {pkg.summary}
                  </p>
                  <ul className="flex flex-col gap-1.5 pt-gutter-xs border-t border-light-outline-variant font-body text-body-sm text-light-on-surface">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-surface-teal shrink-0"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#inquiry-form"
                  onClick={() =>
                    setPackageTier(pkg.value as PresaleFormInput['packageTier'])
                  }
                  className={`w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded-control font-label text-label-lg transition-colors duration-state-change ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary hover:bg-deep-water'
                      : 'bg-light-surface-container text-light-primary border border-light-outline-variant hover:bg-light-primary hover:text-light-on-primary'
                  }`}
                >
                  {isSelected ? 'Selected in Form' : pkg.ctaLabel}
                </a>
              </article>
            );
          })}
        </div>
      </div>

      {/* Sector Switcher + Illustrative ROI Calculator */}
      <div className="bg-light-surface-container border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <span className="font-label text-label-sm text-light-primary">
              Illustrative Impact Estimator
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Estimate avoided commuter wage or shift disruption
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Defaults to ₱{BRAND.defaultDailyWagePhp}/day for planning estimates—adjust values for your local cohort.
            </p>
          </div>

          <div
            className="inline-flex rounded-control border border-light-outline-variant bg-light-surface-container-low p-1 self-start"
            role="group"
            aria-label="Target sector"
          >
            <button
              type="button"
              aria-pressed={sector === 'public'}
              onClick={() => setSector('public')}
              className={`px-3 py-2 rounded-sm font-label text-label-sm transition-colors ${
                sector === 'public'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Public · LGU / CDRRMO
            </button>
            <button
              type="button"
              aria-pressed={sector === 'private'}
              onClick={() => {
                setSector('private');
                if (beneficiaries === 5000) setBeneficiaries(500);
              }}
              className={`px-3 py-2 rounded-sm font-label text-label-sm transition-colors ${
                sector === 'private'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Private · Fleet / BPO
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                {sector === 'public'
                  ? 'Commuters Reached per Event'
                  : 'Employees / Drivers Impacted'}
              </span>
              <input
                type="number"
                min={50}
                max={100000}
                step={50}
                value={beneficiaries}
                onChange={(e) =>
                  setBeneficiaries(Math.max(1, Number(e.target.value) || 0))
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Severe Rain / Flood Days per Year
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={eventsPerYear}
                onChange={(e) =>
                  setEventsPerYear(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                {sector === 'public'
                  ? 'Daily Wage Basis (₱/day)'
                  : 'Avg. Shift / Delay Cost (₱/day)'}
              </span>
              <input
                type="number"
                min={100}
                max={10000}
                step={10}
                value={dailyWage}
                onChange={(e) =>
                  setDailyWage(Math.max(1, Number(e.target.value) || 0))
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Conservative Share Avoided ({avoidancePct}%)
              </span>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={avoidancePct}
                onChange={(e) => setAvoidancePct(Number(e.target.value))}
                className="w-full accent-gauge-blue mt-3"
              />
            </label>
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Modeled Annual Value ({avoidancePct}% avoided)
              </span>
              <span className="font-mono text-headline-lg-mobile text-light-primary tabular-nums">
                {formatPhp(illustrativeAvoidedLoss)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Gross Exposure (100%)
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatPhp(grossExposure)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  vs. Selected Y1 Tier
                </span>
                <span className="font-mono text-mono-md text-success tabular-nums">
                  {ratio.toFixed(1)}× ({formatPhp(selectedCost)})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Presale Reservation Form (Live Neon DB or Mock Fallback) */}
      <div
        id="inquiry-form"
        className="scroll-mt-24 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-primary">
              Pilot Slot Reservation
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Request an institutional pre-sell slot
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No upfront payment required. Submitting reserves a technical site assessment with our Naga City team.
            </p>
          </div>
          {!liveMode && (
            <span className="self-start shrink-0 px-2.5 py-1 rounded-sm bg-warning/10 border border-warning/30 text-warning font-mono text-mono-sm">
              MOCK MODE · localStorage
            </span>
          )}
        </div>

        <form
          ref={formRef}
          action={liveMode ? formAction : undefined}
          onSubmit={liveMode ? undefined : handleMockSubmit}
          noValidate
          className="flex flex-col gap-gutter-md"
        >
          <input type="hidden" name="sector" value={sector} />
          <input
            type="hidden"
            name="cf-turnstile-response"
            value={turnstileToken}
          />
          {/* Honeypot field — hidden from humans */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="companyWebsite">Leave blank</label>
            <input
              id="companyWebsite"
              name="companyWebsite"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="organizationName"
                className="font-label text-label-sm text-light-on-surface"
              >
                Institution or Agency Name *
              </label>
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                required
                aria-invalid={Boolean(feedback.fieldErrors?.organizationName)}
                placeholder={
                  sector === 'public'
                    ? 'e.g., Naga City CDRRMO'
                    : 'e.g., Bicol Logistics Inc.'
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {feedback.fieldErrors?.organizationName && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.organizationName}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="packageTier"
                className="font-label text-label-sm text-light-on-surface"
              >
                Target Station Package *
              </label>
              <select
                id="packageTier"
                name="packageTier"
                value={packageTier}
                onChange={(e) =>
                  setPackageTier(
                    e.target.value as PresaleFormInput['packageTier']
                  )
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {PACKAGES.map((pkg) => (
                  <option key={pkg.value} value={pkg.value}>
                    {pkg.name} ({pkg.y1PriceLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="contactPerson"
                className="font-label text-label-sm text-light-on-surface"
              >
                Contact Person *
              </label>
              <input
                id="contactPerson"
                name="contactPerson"
                type="text"
                required
                aria-invalid={Boolean(feedback.fieldErrors?.contactPerson)}
                placeholder="Full name"
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {feedback.fieldErrors?.contactPerson && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.contactPerson}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="designation"
                className="font-label text-label-sm text-light-on-surface"
              >
                Designation / Office *
              </label>
              <input
                id="designation"
                name="designation"
                type="text"
                required
                aria-invalid={Boolean(feedback.fieldErrors?.designation)}
                placeholder={
                  sector === 'public'
                    ? 'e.g., LDRRM Officer'
                    : 'e.g., Operations Manager'
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {feedback.fieldErrors?.designation && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.designation}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="email"
                className="font-label text-label-sm text-light-on-surface"
              >
                Official Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                aria-invalid={Boolean(feedback.fieldErrors?.email)}
                placeholder="operations@agency.gov.ph"
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {feedback.fieldErrors?.email && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.email}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="phone"
                className="font-label text-label-sm text-light-on-surface"
              >
                Mobile / Landline (Optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                aria-invalid={Boolean(feedback.fieldErrors?.phone)}
                placeholder="+63 9XX XXX XXXX"
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {feedback.fieldErrors?.phone && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.phone}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="estimatedBeneficiaries"
                className="font-label text-label-sm text-light-on-surface"
              >
                Estimated Beneficiaries / Staff
              </label>
              <input
                id="estimatedBeneficiaries"
                name="estimatedBeneficiaries"
                type="number"
                min={1}
                value={beneficiaries}
                onChange={(e) =>
                  setBeneficiaries(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="procurementPathway"
                className="font-label text-label-sm text-light-on-surface"
              >
                {sector === 'public'
                  ? 'Funding / Procurement Pathway (Optional)'
                  : 'Target Billing / Contract Track (Optional)'}
              </label>
              <input
                id="procurementPathway"
                name="procurementPathway"
                type="text"
                placeholder={
                  sector === 'public'
                    ? 'e.g., LDRRMF · Confirm mode with BAC'
                    : 'e.g., Annual CSR / Fleet Ops budget'
                }
                className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="corridorNotes"
              className="font-label text-label-sm text-light-on-surface"
            >
              Priority Streets or Flooded Intersections
            </label>
            <textarea
              id="corridorNotes"
              name="corridorNotes"
              rows={3}
              placeholder="e.g., Roxas Ave North, Panganiban Dr, Rizal St Tabuco, Magsaysay Ave"
              className="w-full rounded-control border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          {/* Unchecked RA 10173 consent */}
          <div className="flex flex-col gap-1 pt-gutter-xs">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                id="privacyConsent"
                name="privacyConsent"
                type="checkbox"
                required
                aria-invalid={Boolean(feedback.fieldErrors?.privacyConsent)}
                className="mt-1 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                I agree that {BRAND.organization} may collect and process these details to schedule our BAHA pilot assessment, in accordance with the{' '}
                <Link
                  href="/privacy"
                  className="text-light-primary underline underline-offset-2 hover:text-deep-water"
                >
                  RA 10173 Data Privacy Notice
                </Link>.
              </span>
            </label>
            {feedback.fieldErrors?.privacyConsent && (
              <span className="font-body text-body-sm text-light-error">
                {feedback.fieldErrors.privacyConsent}
              </span>
            )}
          </div>

          {/* Cloudflare Turnstile (rendered automatically when configured) */}
          {liveMode && turnstileSiteKey && (
            <div className="flex flex-col gap-1">
              <TurnstileWidget
                siteKey={turnstileSiteKey}
                action="presale_inquiry"
                nonce={nonce}
                resetSignal={resetSignal}
                onTokenChange={handleTokenChange}
              />
              {feedback.fieldErrors?.turnstileToken && (
                <span className="font-body text-body-sm text-light-error">
                  {feedback.fieldErrors.turnstileToken}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {liveMode
                ? 'Typical response within 1–2 business days'
                : 'Use fictional details while testing mock mode'}
            </span>
            <button
              type="submit"
              disabled={liveMode && isPending}
              className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-xl py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60 transition-colors duration-state-change"
            >
              {liveMode
                ? isPending
                  ? 'Submitting…'
                  : 'Reserve Pre-Sell Slot'
                : 'Reserve Pre-Sell Slot (Mock)'}
            </button>
          </div>
        </form>

        <div aria-live="polite">
          {feedback.status === 'success' && (
            <div
              className="bg-light-secondary-container border border-surface-teal rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
              role="status"
            >
              <div className="flex items-start gap-gutter-sm">
                <CheckCircle2
                  className="size-5 text-light-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-headline text-title-md text-light-on-secondary-container">
                    {liveMode
                      ? 'Pre-sell slot request recorded'
                      : 'Mock inquiry saved locally'}
                  </span>
                  <p className="font-body text-body-sm text-light-on-secondary-container">
                    Reference{' '}
                    <strong className="font-mono tabular-nums">
                      {feedback.referenceCode}
                    </strong>{' '}
                    for <strong>{feedback.organizationName}</strong> (
                    {feedback.packageLabel}). Our Naga City team will reach out to schedule your site survey.
                  </p>
                </div>
              </div>
              {!liveMode && (
                <Link
                  href="/admin/inquiries"
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
                >
                  <span>Open Admin Pipeline</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}

          {feedback.status === 'error' && feedback.message && (
            <div
              className="bg-light-surface border border-light-error rounded-md p-gutter-md flex items-start gap-gutter-sm"
              role="alert"
            >
              <AlertCircle
                className="size-5 text-light-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span className="font-body text-body-sm text-light-error">
                {feedback.message}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}