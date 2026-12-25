'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';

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
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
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

  function handleNativeClose() {
    setSelected(null);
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

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-gutter-md lg:gap-gutter-lg items-stretch">
        {members.map((member) => {
          const showPhoto = hasUsablePhoto(member);

          return (
            <article
              key={member.id}
              className="group h-full bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-surface-teal/70 hover:shadow-[0_14px_30px_-16px_rgba(11,36,71,0.25)]"
            >
              <div>
                {showPhoto ? (
                  <div className="relative w-full aspect-[4/3] sm:aspect-auto sm:h-60 bg-light-surface-container overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={member.photo}
                      alt={`Portrait of ${member.name}, ${member.role}`}
                      loading="lazy"
                      onError={() => markPhotoFailed(member)}
                      className="w-full h-full object-cover object-top transition-transform duration-500 sm:group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-deep-water/45 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="relative aspect-[16/9] sm:aspect-auto sm:h-60 bg-gradient-to-br from-deep-indigo via-gauge-blue to-surface-teal flex items-center justify-center overflow-hidden"
                  >
                    <span className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-deep-water/35 border border-white/30 text-white font-headline text-2xl sm:text-headline-md flex items-center justify-center tracking-tight">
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

                <div className="p-4 sm:p-gutter-lg flex flex-col gap-1.5 sm:gap-gutter-xs">
                  <span className="font-label text-xs sm:text-label-sm text-light-primary leading-snug">
                    {member.role}
                  </span>
                  <h3 className="font-headline text-lg sm:text-title-lg text-light-on-surface leading-snug">
                    {member.name}
                  </h3>
                  <p className="font-body text-sm sm:text-body-sm leading-relaxed text-light-on-surface-variant">
                    {member.summary}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 sm:p-gutter-lg sm:pt-0">
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setSelected(member);
                  }}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change cursor-pointer touch-manipulation"
                >
                  <span>View Full Profile</span>
                  <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Sheet on Mobile, Centered Modal on Desktop */}
      <dialog
        ref={dialogRef}
        aria-labelledby="modal-member-name"
        onClose={handleNativeClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) requestClose();
        }}
        className="baha-modal m-0 mt-auto w-full max-w-none max-h-[90dvh] rounded-t-2xl rounded-b-none sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-2xl sm:max-h-[85vh] sm:rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant p-0 shadow-2xl"
      >
        {selected && (
          <div className="flex flex-col max-h-[90dvh] sm:max-h-[85vh]">
            {/* Top Wave Bar */}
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

            {/* Sticky Modal Header */}
            <div className="shrink-0 flex items-start justify-between gap-3 px-4 py-4 sm:px-gutter-xl sm:pt-gutter-lg sm:pb-gutter-md border-b border-light-outline-variant bg-light-surface-container-low">
              <div className="flex items-center gap-3 sm:gap-gutter-lg min-w-0">
                {hasUsablePhoto(selected) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.photo}
                    alt={`Portrait of ${selected.name}`}
                    onError={() => markPhotoFailed(selected)}
                    className="size-14 sm:size-20 rounded-md object-cover object-top border border-light-outline-variant shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="size-14 sm:size-20 rounded-md bg-gradient-to-br from-deep-indigo via-gauge-blue to-surface-teal text-white font-headline text-lg sm:text-headline-md flex items-center justify-center shrink-0"
                  >
                    {selected.initials}
                  </div>
                )}

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-xs sm:text-label-sm text-light-primary leading-snug">
                    {selected.role}
                  </span>
                  <h3
                    id="modal-member-name"
                    className="font-headline text-lg sm:text-headline-md text-light-on-surface leading-tight"
                  >
                    {selected.name}
                  </h3>
                  <span className="font-body text-xs sm:text-body-sm text-light-on-surface-variant truncate">
                    {selected.affiliation}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={requestClose}
                aria-label="Close profile window"
                className="shrink-0 inline-flex items-center justify-center size-11 sm:size-10 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-gutter-xl sm:py-gutter-lg flex flex-col gap-5 sm:gap-gutter-lg">
              <div className="flex flex-col gap-1.5 sm:gap-gutter-sm">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Profile & Mission Contribution
                </span>
                <p className="font-body text-sm sm:text-body-md leading-relaxed text-light-on-surface text-pretty">
                  {selected.bio}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:gap-gutter-sm">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Core Responsibilities
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-gutter-sm font-body text-sm sm:text-body-sm">
                  {selected.focus.map((item) => (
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

            {/* Sticky Footer Action with Mobile Safe Area Padding */}
            <div className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-gutter-xl sm:py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex justify-end">
              <button
                type="button"
                onClick={requestClose}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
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