'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  initials: string;
  photo?: string;
  summary: string;
  bio: string;
  focus: string[];
}

export function TeamRosterModal({ members }: { members: TeamMember[] }) {
  // Desktop modal state
  const [selectedDesktop, setSelectedDesktop] = useState<TeamMember | null>(
    null
  );
  // Mobile speech-bubble state
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedDesktop) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedDesktop]);

  useEffect(() => {
    if (!mobileOpenId) return;
    const el = bubbleRef.current;
    if (!el) return;

    const frame = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [mobileOpenId]);

  function handleNativeClose() {
    setSelectedDesktop(null);
    triggerRef.current?.focus();
  }

  function requestClose() {
    dialogRef.current?.close();
  }

  function hasUsablePhoto(member: TeamMember): boolean {
    if (!member.photo) return false;
    return !failedPhotos[`${member.id}:${member.photo}`];
  }

  function markPhotoFailed(member: TeamMember) {
    if (!member.photo) return;
    const key = `${member.id}:${member.photo}`;
    setFailedPhotos((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }

  // Pair members into rows of 2 for the compact mobile 2-column grid
  const mobileRows: TeamMember[][] = [];
  for (let i = 0; i < members.length; i += 2) {
    mobileRows.push(members.slice(i, i + 2));
  }

  const activeMobileIndex = mobileOpenId
    ? members.findIndex((m) => m.id === mobileOpenId)
    : -1;

  function stepMobileMember(delta: number) {
    if (members.length === 0 || activeMobileIndex === -1) return;
    const nextIdx =
      (activeMobileIndex + delta + members.length) % members.length;
    setMobileOpenId(members[nextIdx].id);
  }

  return (
    <>
      {/* ================= MOBILE: COMPACT 2x2 GRID + SPEECH BUBBLE ================= */}
      <div className="md:hidden flex flex-col gap-3">
        {mobileRows.map((row, rowIdx) => {
          const activeColIdx = row.findIndex((m) => m.id === mobileOpenId);
          const activeMember = activeColIdx !== -1 ? row[activeColIdx] : null;
          // Align speech-bubble pointer directly beneath the left (25%) or right (75%) tile
          const tailLeftClass =
            row.length === 1
              ? 'left-1/4'
              : activeColIdx === 0
                ? 'left-1/4'
                : 'left-3/4';

          return (
            <div key={rowIdx} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3 items-stretch">
                {row.map((member) => {
                  const showPhoto = hasUsablePhoto(member);
                  const isActive = member.id === mobileOpenId;

                  return (
                    <article
                      key={member.id}
                      className={`group relative min-w-0 grid grid-rows-[auto_1fr_auto] rounded-md overflow-hidden border transition-all duration-200 bg-light-surface-container-low ${
                        isActive
                          ? 'border-surface-teal ring-1 ring-surface-teal shadow-[0_10px_24px_-12px_rgba(1,183,212,0.55)] -translate-y-0.5'
                          : 'border-light-outline-variant shadow-xs'
                      }`}
                    >
                      {/* 1:1 Square Portrait Frame (absolute child prevents iOS WebKit height blowout) */}
                      <div className="relative w-full aspect-square bg-light-surface-container overflow-hidden">
                        {showPhoto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.photo}
                            alt={`Portrait of ${member.name}, ${member.role}`}
                            loading="lazy"
                            onError={() => markPhotoFailed(member)}
                            className="absolute inset-0 block w-full h-full object-cover object-center"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-deep-indigo via-gauge-blue to-surface-teal flex items-center justify-center overflow-hidden"
                          >
                            <span className="relative z-10 size-14 rounded-lg bg-deep-water/35 border border-white/30 text-white font-headline font-bold text-xl flex items-center justify-center tracking-tight">
                              {member.initials}
                            </span>
                            <svg
                              className="absolute bottom-0 left-0 w-full h-7 pointer-events-none"
                              viewBox="0 0 240 28"
                              preserveAspectRatio="none"
                              fill="none"
                            >
                              <path
                                d="M0 14C60 2 120 24 180 12C210 6 225 14 240 10V28H0V14Z"
                                fill="#FFFFFF"
                                fillOpacity="0.14"
                              />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Compact Name & Role Strip */}
                      <div className="p-2.5 flex flex-col justify-between gap-1.5 bg-light-surface-container-low">
                        <div className="flex flex-col gap-0.5">
                          <h3 className="font-headline font-bold text-[13px] leading-tight text-light-on-surface line-clamp-2">
                            {member.name}
                          </h3>
                          <span className="font-mono text-[10px] leading-snug text-light-primary line-clamp-2">
                            {member.role}
                          </span>
                        </div>
                        <button
                          type="button"
                          aria-expanded={isActive}
                          aria-controls={
                            isActive ? `team-speech-${member.id}` : undefined
                          }
                          aria-label={`${isActive ? 'Hide' : 'View'} bio for ${member.name}`}
                          onClick={() =>
                            setMobileOpenId((cur) =>
                              cur === member.id ? null : member.id
                            )
                          }
                          className="pt-1 text-left font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant cursor-pointer touch-manipulation focus-visible:outline-none after:content-[''] after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-light-primary"
                        >
                          {isActive ? 'Viewing bio' : 'Tap for bio'}
                        </button>
                      </div>

                      {/* Bottom Active Accent Bar */}
                      <span
                        className={`block h-[3px] w-full transition-opacity duration-200 bg-gradient-to-r from-gauge-blue to-surface-teal ${
                          isActive ? 'opacity-100' : 'opacity-0'
                        }`}
                        aria-hidden="true"
                      />
                    </article>
                  );
                })}
              </div>

              {/* Inline Speech Bubble directly beneath the tapped row */}
              {activeMember && (
                <div
                  key={activeMember.id}
                  id={`team-speech-${activeMember.id}`}
                  ref={bubbleRef}
                  role="region"
                  aria-label={`Profile details for ${activeMember.name}`}
                  className="relative mt-1.5 baha-speech-pop"
                >
                  {/* Directional Speech-Bubble Pointer Tail */}
                  <span
                    className={`pointer-events-none absolute -top-2 ${tailLeftClass} -translate-x-1/2 size-4 rotate-45 bg-[#091F40] border-t border-l border-surface-teal/70 z-10`}
                    aria-hidden="true"
                  />

                  {/* Speech Bubble Body */}
                  <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-[#091F40] via-[#0D2A54] to-[#081A36] text-white border border-surface-teal/65 shadow-[0_18px_36px_-16px_rgba(7,25,54,0.75)]">
                    {/* Top Teal-Blue Hairline */}
                    <div
                      className="h-[2.5px] w-full bg-gradient-to-r from-gauge-blue via-surface-teal to-[#38BDF8]"
                      aria-hidden="true"
                    />

                    <div className="p-4 flex flex-col gap-3.5">
                      {/* Header: Role Kicker, Name, Affiliation + Close */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="inline-flex items-center border-l-2 border-surface-teal pl-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#67E8F9] leading-snug">
                            {activeMember.role}
                          </span>
                          <h3 className="font-headline font-bold text-lg text-white leading-tight">
                            {activeMember.name}
                          </h3>
                          <span className="font-body text-xs text-[#BAE6FD]/80">
                            {activeMember.affiliation}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMobileOpenId(null)}
                          aria-label={`Close ${activeMember.name} profile`}
                          className="shrink-0 inline-flex items-center justify-center size-9 rounded-control bg-white/[0.08] border border-white/20 text-white hover:border-surface-teal hover:text-surface-teal transition-colors cursor-pointer"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Bio Statement */}
                      <p className="font-body text-[13.5px] leading-relaxed text-[#ECFEFF]/95 border-t border-white/10 pt-3">
                        {activeMember.bio}
                      </p>

                      {/* Core Responsibilities */}
                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#67E8F9]/90">
                          Core Responsibilities
                        </span>
                        <ul className="grid grid-cols-1 gap-1.5">
                          {activeMember.focus.map((item) => (
                            <li
                              key={item}
                              className="bg-white/[0.06] border border-white/10 border-l-2 border-l-surface-teal rounded-sm px-2.5 py-2 font-body text-xs leading-snug text-[#ECFEFF]"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Quick Prev / Next Switcher */}
                      {members.length > 1 && (
                        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => stepMobileMember(-1)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-control bg-white/[0.06] border border-white/15 font-mono text-[11px] text-[#BAE6FD] hover:border-surface-teal hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronLeft
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            <span>Prev</span>
                          </button>

                          <span className="font-mono text-[11px] text-[#BAE6FD]/75 tabular-nums">
                            {activeMobileIndex + 1} / {members.length}
                          </span>

                          <button
                            type="button"
                            onClick={() => stepMobileMember(1)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-control bg-white/[0.06] border border-white/15 font-mono text-[11px] text-[#BAE6FD] hover:border-surface-teal hover:text-white transition-colors cursor-pointer"
                          >
                            <span>Next</span>
                            <ChevronRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ================= DESKTOP / TABLET: BALANCED 2-COL / 4-COL CARDS ================= */}
      <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
        {members.map((member) => {
          const showPhoto = hasUsablePhoto(member);

          return (
            <article
              key={member.id}
              className="group h-full bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-surface-teal/70 hover:shadow-[0_14px_30px_-16px_rgba(11,36,71,0.25)]"
            >
              <div>
                <div className="relative w-full aspect-square bg-light-surface-container overflow-hidden">
                  {showPhoto ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={member.photo}
                        alt={`Portrait of ${member.name}, ${member.role}`}
                        loading="lazy"
                        onError={() => markPhotoFailed(member)}
                        className="absolute inset-0 block w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-deep-water/40 to-transparent"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-br from-deep-indigo via-gauge-blue to-surface-teal flex items-center justify-center overflow-hidden"
                    >
                      <span className="relative z-10 w-20 h-20 rounded-xl bg-deep-water/35 border border-white/30 text-white font-headline text-headline-md flex items-center justify-center tracking-tight">
                        {member.initials}
                      </span>
                      <svg
                        className="absolute bottom-0 left-0 w-full h-10 pointer-events-none"
                        viewBox="0 0 400 40"
                        preserveAspectRatio="none"
                        fill="none"
                      >
                        <path
                          d="M0 18C90 2 190 30 290 14C340 6 370 18 400 12V40H0V18Z"
                          fill="#FFFFFF"
                          fillOpacity="0.14"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-primary leading-snug">
                    {member.role}
                  </span>
                  <h3 className="font-headline text-title-lg text-light-on-surface leading-snug">
                    {member.name}
                  </h3>
                  <p className="font-body text-body-sm leading-relaxed text-light-on-surface-variant">
                    {member.summary}
                  </p>
                </div>
              </div>

              <div className="p-gutter-lg pt-0">
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setSelectedDesktop(member);
                  }}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span>View Full Profile</span>
                  <ExternalLink
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* ================= DESKTOP FULL PROFILE MODAL ================= */}
      <dialog
        ref={dialogRef}
        aria-labelledby="modal-member-name"
        onClose={handleNativeClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) requestClose();
        }}
        className="baha-modal m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] overflow-hidden bg-light-surface-container-low border border-light-outline-variant rounded-lg p-0 shadow-2xl"
      >
        {selectedDesktop && (
          <div className="flex flex-col max-h-[85vh]">
            <svg
              className="w-full h-3 block shrink-0"
              viewBox="0 0 640 12"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <rect width="640" height="12" fill="#1B4FA0" />
              <path
                d="M0 6C160 0 320 12 480 6C560 3 600 8 640 5V12H0V6Z"
                fill="#01B7D4"
              />
            </svg>

            <div className="shrink-0 flex items-start justify-between gap-gutter-md px-gutter-xl pt-gutter-lg pb-gutter-md border-b border-light-outline-variant">
              <div className="flex items-center gap-gutter-lg min-w-0">
                {hasUsablePhoto(selectedDesktop) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedDesktop.photo}
                    alt={`Portrait of ${selectedDesktop.name}`}
                    onError={() => markPhotoFailed(selectedDesktop)}
                    className="size-24 rounded-md object-cover object-center border border-light-outline-variant shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="size-20 rounded-md bg-gradient-to-br from-deep-indigo via-gauge-blue to-surface-teal text-white font-headline text-headline-md flex items-center justify-center shrink-0"
                  >
                    {selectedDesktop.initials}
                  </div>
                )}

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-light-primary">
                    {selectedDesktop.role}
                  </span>
                  <h3
                    id="modal-member-name"
                    className="font-headline text-headline-md text-light-on-surface leading-tight"
                  >
                    {selectedDesktop.name}
                  </h3>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {selectedDesktop.affiliation}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={requestClose}
                aria-label="Close profile window"
                className="shrink-0 inline-flex items-center justify-center size-10 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Profile & Mission Contribution
                </span>
                <p className="font-body text-body-md leading-relaxed text-light-on-surface text-pretty">
                  {selectedDesktop.bio}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Core Responsibilities
                </span>
                <ul className="grid grid-cols-2 gap-gutter-sm font-body text-body-sm">
                  {selectedDesktop.focus.map((item) => (
                    <li
                      key={item}
                      className="bg-light-surface border border-light-outline-variant border-l-2 border-l-surface-teal rounded-sm px-3 py-2.5 text-light-on-surface"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0 px-gutter-xl py-gutter-md border-t border-light-outline-variant flex justify-end">
              <button
                type="button"
                onClick={requestClose}
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}