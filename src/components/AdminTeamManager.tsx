'use client';

import { useActionState, useState, useTransition } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteTeamMemberAction,
  saveTeamMemberAction,
  type CmsActionResult,
} from '@/actions/cms';
import type { AdminTeamMemberRow } from '@/lib/cms-dal';
import { TeamPhotoDropzone } from './TeamPhotoDropzone';

const INITIAL: CmsActionResult = { status: 'idle' };

const EMPTY_FORM: AdminTeamMemberRow = {
  id: '',
  slug: '',
  name: '',
  roleTitle: '',
  affiliation: 'Bicol University · TGC Systems Solutions',
  initials: '',
  photoUrl: '',
  summary: '',
  bio: '',
  focusAreas: [],
  sortOrder: 10,
  isPublished: true,
  updatedAt: null,
};

export function AdminTeamManager({
  members,
  canEdit,
}: {
  members: AdminTeamMemberRow[];
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState<AdminTeamMemberRow>(EMPTY_FORM);
  const [state, formAction, isPending] = useActionState(
    saveTeamMemberAction,
    INITIAL
  );
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function handleDelete(member: AdminTeamMemberRow) {
    if (!window.confirm(`Delete profile for ${member.name}?`)) return;
    startDelete(async () => {
      const res = await deleteTeamMemberAction(member.id);
      setDeleteMsg(res.message ?? null);
      if (editing.id === member.id) setEditing(EMPTY_FORM);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Roster List */}
      <div className="lg:col-span-6 flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Team Profiles ({members.length})
          </h1>
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing(EMPTY_FORM)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water cursor-pointer"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>New Profile</span>
            </button>
          )}
        </div>

        {deleteMsg && (
          <p className="font-body text-body-sm text-light-primary bg-light-secondary-container border border-surface-teal rounded-md px-3 py-2">
            {deleteMsg}
          </p>
        )}

        <div className="flex flex-col gap-gutter-sm">
          {members.map((m) => (
            <article
              key={m.id}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-start justify-between gap-gutter-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-control overflow-hidden bg-light-primary text-light-on-primary font-headline text-title-md flex items-center justify-center shrink-0 border border-light-outline-variant">
                  {m.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photoUrl}
                      alt={m.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{m.initials}</span>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      {m.name}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                        m.isPublished
                          ? 'bg-success text-on-success'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {m.isPublished ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-primary">
                    {m.roleTitle}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    /{m.slug} · order {m.sortOrder}
                  </p>
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(m)}
                    aria-label={`Edit ${m.name}`}
                    className="p-2 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDelete(m)}
                    aria-label={`Delete ${m.name}`}
                    className="p-2 rounded-control border border-light-outline-variant text-light-error hover:bg-light-surface-container cursor-pointer"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* Right: Create / Edit Form */}
      {canEdit && (
        <form
          key={editing.id || 'new'}
          action={formAction}
          className="lg:col-span-6 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <input type="hidden" name="id" value={editing.id} />
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {editing.id ? `Edit ${editing.name}` : 'Add Team Member'}
          </h2>

          {state.message && (
            <p
              role="status"
              className={`rounded-md px-3 py-2 font-body text-body-sm border ${
                state.status === 'success'
                  ? 'bg-light-secondary-container border-surface-teal text-light-on-secondary-container'
                  : 'bg-light-surface border-light-error text-light-error'
              }`}
            >
              {state.message}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Full Name *</span>
              <input
                name="name"
                required
                defaultValue={editing.name}
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">URL Slug *</span>
              <input
                name="slug"
                required
                defaultValue={editing.slug}
                placeholder="e.g. lorie-sariba"
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm">Role Title *</span>
              <input
                name="roleTitle"
                required
                defaultValue={editing.roleTitle}
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Initials *</span>
              <input
                name="initials"
                required
                maxLength={4}
                defaultValue={editing.initials}
                placeholder="LS"
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm uppercase"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm">Affiliation *</span>
              <input
                name="affiliation"
                required
                defaultValue={editing.affiliation}
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Sort Order</span>
              <input
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={editing.sortOrder}
                className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm"
              />
            </label>
          </div>

          {/* Drag-and-Drop Profile Photo Uploader */}
          <TeamPhotoDropzone
            defaultUrl={editing.photoUrl}
            initials={editing.initials}
          />

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Card Summary *</span>
            <textarea
              name="summary"
              required
              rows={2}
              defaultValue={editing.summary}
              className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Full Bio (Modal) *</span>
            <textarea
              name="bio"
              required
              rows={3}
              defaultValue={editing.bio}
              className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">
              Focus Areas (One per line) *
            </span>
            <textarea
              name="focusAreas"
              required
              rows={4}
              defaultValue={editing.focusAreas.join('\n')}
              placeholder={'Product discovery\nStakeholder alignment'}
              className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={editing.isPublished}
              className="rounded-sm border-light-outline text-light-primary"
            />
            <span className="font-label text-label-sm text-light-on-surface">
              Published on public /team page
            </span>
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60 cursor-pointer"
          >
            {isPending
              ? 'Saving…'
              : editing.id
                ? 'Update Profile'
                : 'Create Profile'}
          </button>
        </form>
      )}
    </div>
  );
}