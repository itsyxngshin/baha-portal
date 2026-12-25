'use client';

import { useActionState, useState, useTransition } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteChangelogAction,
  saveChangelogAction,
  type CmsActionResult,
} from '@/actions/cms';
import type { AdminChangelogRow } from '@/lib/cms-dal';
import { CONTENT_STATUSES, RELEASE_TYPES } from '@/lib/cms-schemas';

const INITIAL: CmsActionResult = { status: 'idle' };

const EMPTY_CL: AdminChangelogRow = {
  id: '',
  version: '',
  slug: '',
  title: '',
  summary: '',
  bodyMd: '',
  releaseType: 'web',
  status: 'draft',
  releasedAt: new Date().toISOString().slice(0, 10),
  updatedAt: null,
};

export function AdminChangelogManager({
  entries,
  role,
}: {
  entries: AdminChangelogRow[];
  role: 'super_admin' | 'editor' | 'ops' | 'viewer';
}) {
  const canEditAll = role === 'super_admin' || role === 'editor';
  const canCreateDraft = canEditAll || role === 'ops';

  const [editing, setEditing] = useState<AdminChangelogRow>(EMPTY_CL);
  const [state, formAction, isPending] = useActionState(saveChangelogAction, INITIAL);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function handleDelete(entry: AdminChangelogRow) {
    if (!window.confirm(`Delete changelog ${entry.version}?`)) return;
    startDelete(async () => {
      const res = await deleteChangelogAction(entry.id);
      setDeleteMsg(res.message ?? null);
      if (editing.id === entry.id) setEditing(EMPTY_CL);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Changelogs ({entries.length})
          </h1>
          {canCreateDraft && (
            <button
              type="button"
              onClick={() => setEditing(EMPTY_CL)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>New Release</span>
            </button>
          )}
        </div>

        {deleteMsg && (
          <p className="font-body text-body-sm text-light-primary bg-light-secondary-container border border-surface-teal rounded-md px-3 py-2">
            {deleteMsg}
          </p>
        )}

        <div className="flex flex-col gap-gutter-sm">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-start justify-between gap-gutter-sm"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="font-mono text-mono-sm text-light-primary">
                    {entry.version}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {entry.releaseType}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {entry.status}
                  </span>
                </div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  {entry.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {entry.summary}
                </p>
              </div>

              {canEditAll && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(entry)}
                    aria-label={`Edit ${entry.version}`}
                    className="p-2 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDelete(entry)}
                    aria-label={`Delete ${entry.version}`}
                    className="p-2 rounded-control border border-light-outline-variant text-light-error hover:bg-light-surface-container"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {canCreateDraft && (
        <form
          key={editing.id || 'new-cl'}
          action={formAction}
          className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <input type="hidden" name="id" value={editing.id} />
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {editing.id ? `Edit ${editing.version}` : 'Create Changelog Release'}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Version *</span>
              <input name="version" required defaultValue={editing.version} placeholder="v0.2.0" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
            </label>
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm">Slug *</span>
              <input name="slug" required defaultValue={editing.slug} placeholder="v0-2-0-cms-and-audit-log" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Release Title *</span>
            <input name="title" required defaultValue={editing.title} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Release Type</span>
              <select name="releaseType" defaultValue={editing.releaseType} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm">
                {RELEASE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Status</span>
              <select name="status" defaultValue={canEditAll ? editing.status : 'draft'} disabled={!canEditAll} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm disabled:opacity-60">
                {CONTENT_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Release Date</span>
              <input name="releasedAt" type="date" defaultValue={editing.releasedAt ? editing.releasedAt.slice(0, 10) : ''} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Short Summary *</span>
            <textarea name="summary" required rows={2} defaultValue={editing.summary} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Release Notes (Markdown) *</span>
            <textarea name="bodyMd" required rows={7} defaultValue={editing.bodyMd} placeholder={'## Added\n- Item one\n- Item two'} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60"
          >
            {isPending ? 'Saving…' : editing.id ? 'Update Release' : 'Create Release'}
          </button>
        </form>
      )}
    </div>
  );
}