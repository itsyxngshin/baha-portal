'use client';

import { useActionState, useState, useTransition } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteNewsPostAction,
  saveNewsPostAction,
  type CmsActionResult,
} from '@/actions/cms';
import type { AdminNewsRow } from '@/lib/cms-dal';
import { CONTENT_STATUSES, NEWS_CATEGORIES } from '@/lib/cms-schemas';

const INITIAL: CmsActionResult = { status: 'idle' };

const EMPTY_NEWS: AdminNewsRow = {
  id: '',
  slug: '',
  title: '',
  excerpt: '',
  bodyMd: '',
  category: 'announcement',
  coverImageUrl: '',
  status: 'draft',
  isFeatured: false,
  seoTitle: '',
  seoDescription: '',
  publishedAt: null,
  updatedAt: null,
};

export function AdminNewsManager({
  posts,
  role,
}: {
  posts: AdminNewsRow[];
  role: 'super_admin' | 'editor' | 'ops' | 'viewer';
}) {
  const canEditAll = role === 'super_admin' || role === 'editor';
  const canCreateDraft = canEditAll || role === 'ops';

  const [editing, setEditing] = useState<AdminNewsRow>(EMPTY_NEWS);
  const [state, formAction, isPending] = useActionState(saveNewsPostAction, INITIAL);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function handleDelete(post: AdminNewsRow) {
    if (!window.confirm(`Delete news post "${post.title}"?`)) return;
    startDelete(async () => {
      const res = await deleteNewsPostAction(post.id);
      setDeleteMsg(res.message ?? null);
      if (editing.id === post.id) setEditing(EMPTY_NEWS);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            News & Updates ({posts.length})
          </h1>
          {canCreateDraft && (
            <button
              type="button"
              onClick={() => setEditing(EMPTY_NEWS)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>New Post</span>
            </button>
          )}
        </div>

        {deleteMsg && (
          <p className="font-body text-body-sm text-light-primary bg-light-secondary-container border border-surface-teal rounded-md px-3 py-2">
            {deleteMsg}
          </p>
        )}

        <div className="flex flex-col gap-gutter-sm">
          {posts.length === 0 ? (
            <p className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md font-body text-body-sm text-light-on-surface-variant">
              No news posts yet. Create your first announcement on the right.
            </p>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-start justify-between gap-gutter-sm"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                        post.status === 'published'
                          ? 'bg-success text-on-success'
                          : post.status === 'draft'
                            ? 'bg-warning text-on-warning'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {post.status}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {post.category}
                    </span>
                  </div>
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    {post.title}
                  </h2>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                    /news/{post.slug}
                  </p>
                </div>

                {canEditAll && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditing(post)}
                      aria-label={`Edit ${post.title}`}
                      className="p-2 rounded-control border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(post)}
                      aria-label={`Delete ${post.title}`}
                      className="p-2 rounded-control border border-light-outline-variant text-light-error hover:bg-light-surface-container"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>

      {canCreateDraft && (
        <form
          key={editing.id || 'new-news'}
          action={formAction}
          className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <input type="hidden" name="id" value={editing.id} />
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {editing.id ? `Edit: ${editing.title}` : 'Create News Post'}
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
              <span className="font-label text-label-sm">Headline *</span>
              <input name="title" required defaultValue={editing.title} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Slug *</span>
              <input name="slug" required defaultValue={editing.slug} placeholder="naga-pilot-update" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Category</span>
              <select name="category" defaultValue={editing.category} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm">
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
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
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Excerpt *</span>
            <textarea name="excerpt" required rows={2} defaultValue={editing.excerpt} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Body (Markdown: ## headings, - bullets, **bold**) *</span>
            <textarea name="bodyMd" required rows={8} defaultValue={editing.bodyMd} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">SEO Title (Optional, max 70)</span>
              <input name="seoTitle" maxLength={70} defaultValue={editing.seoTitle} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Cover Image URL (Optional)</span>
              <input name="coverImageUrl" defaultValue={editing.coverImageUrl} placeholder="/images/news/pilot.webp" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">SEO Meta Description (Optional, max 180)</span>
            <input name="seoDescription" maxLength={180} defaultValue={editing.seoDescription} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
          </label>

          {canEditAll && (
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isFeatured" defaultChecked={editing.isFeatured} className="rounded-sm border-light-outline text-light-primary" />
              <span className="font-label text-label-sm">Feature at top of /news</span>
            </label>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60"
          >
            {isPending ? 'Saving…' : editing.id ? 'Save Changes' : 'Create Post'}
          </button>
        </form>
      )}
    </div>
  );
}