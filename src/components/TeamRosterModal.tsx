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

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {members.map((member) => (
          <article
            key={member.id}
            className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
          >
            <div>
              {member.photo ? (
                <div className="relative w-full h-64 bg-light-surface-container overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.photo}
                    alt={`Portrait of ${member.name}, ${member.role}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="relative h-44 bg-linear-to-br from-deep-indigo via-gauge-blue to-surface-teal flex items-center justify-center overflow-hidden"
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

              <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-primary">
                  {member.role}
                </span>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {member.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {member.summary}
                </p>
              </div>
            </div>

            <div className="p-gutter-lg pt-0">
              <button
                type="button"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setSelected(member);
                }}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change cursor-pointer"
              >
                <span>View Full Profile</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="modal-member-name"
        onClose={handleNativeClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) requestClose();
        }}
        className="baha-modal m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] overflow-y-auto bg-light-surface-container-low border border-light-outline-variant rounded-lg p-0 shadow-lg"
      >
        {selected && (
          <div>
            <svg
              className="w-full h-3 block"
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

            <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md sm:gap-gutter-lg">
                  {selected.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selected.photo}
                      alt={`Portrait of ${selected.name}`}
                      className="w-16 h-16 sm:w-24 sm:h-24 rounded-md object-cover border border-light-outline-variant shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-linear-to-br from-deep-indigo via-gauge-blue to-surface-teal text-white font-headline text-title-lg sm:text-headline-md flex items-center justify-center shrink-0"
                    >
                      {selected.initials}
                    </div>
                  )}

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-primary">
                      {selected.role}
                    </span>
                    <h3
                      id="modal-member-name"
                      className="font-headline text-title-lg sm:text-headline-md text-light-on-surface"
                    >
                      {selected.name}
                    </h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {selected.affiliation}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={requestClose}
                  aria-label="Close profile window"
                  className="inline-flex items-center justify-center p-2 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Profile & Mission Contribution
                </span>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {selected.bio}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Core Responsibilities
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-body text-body-sm">
                  {selected.focus.map((item) => (
                    <li
                      key={item}
                      className="bg-light-surface border border-light-outline-variant rounded-sm px-3 py-2 text-light-on-surface"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={requestClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}