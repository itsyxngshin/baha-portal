'use client';

import { useActionState, useState, useTransition } from 'react';
import {
  createTeamAccountAction,
  updateTeamAccountAction,
  type CmsActionResult,
} from '@/actions/cms';
import type { AdminUserRow } from '@/lib/cms-dal';
import { USER_ROLES } from '@/lib/cms-schemas';

const INITIAL: CmsActionResult = { status: 'idle' };

export function AdminAccountsManager({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: string;
}) {
  const [createState, createAction, isCreating] = useActionState(
    createTeamAccountAction,
    INITIAL
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isUpdating, startUpdate] = useTransition();

  function handleUpdate(id: string, role: string, isActive: boolean) {
    startUpdate(async () => {
      const res = await updateTeamAccountAction(id, role, isActive);
      setStatusMsg(res.message ?? null);
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-7 flex flex-col gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Team Accounts & Roles ({users.length})
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Deactivating an account immediately revokes active sessions and logs an audit event.
          </p>
        </div>

        {statusMsg && (
          <p role="status" className="rounded-md px-3 py-2 bg-light-secondary-container border border-surface-teal font-body text-body-sm text-light-on-secondary-container">
            {statusMsg}
          </p>
        )}

        <div className="flex flex-col gap-gutter-sm">
          {users.map((u) => {
            const isSelf = u.id === currentUserId;
            return (
              <div
                key={u.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {u.name}
                    </span>
                    {isSelf && (
                      <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        You
                      </span>
                    )}
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {u.email}
                  </div>
                  <div className="font-mono text-mono-sm text-light-on-surface-variant">
                    Last login: {u.lastLoginAt ? u.lastLoginAt.slice(0, 16).replace('T', ' ') + ' UTC' : 'Never'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Role for ${u.email}`}
                    disabled={isUpdating || isSelf}
                    defaultValue={u.role}
                    onChange={(e) => handleUpdate(u.id, e.target.value, u.isActive)}
                    className="rounded-control border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm disabled:opacity-60"
                  >
                    {USER_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={isUpdating || isSelf}
                    onClick={() => handleUpdate(u.id, u.role, !u.isActive)}
                    className={`px-3 py-1.5 rounded-control font-label text-label-sm border disabled:opacity-50 ${
                      u.isActive
                        ? 'bg-success/10 border-success/40 text-success hover:bg-light-error/10 hover:text-light-error hover:border-light-error/40'
                        : 'bg-light-error/10 border-light-error/40 text-light-error'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form
        action={createAction}
        className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-title-lg text-light-on-surface">
          Provision Team Account
        </h2>

        {createState.message && (
          <p
            role="status"
            className={`rounded-md px-3 py-2 font-body text-body-sm border ${
              createState.status === 'success'
                ? 'bg-light-secondary-container border-surface-teal text-light-on-secondary-container'
                : 'bg-light-surface border-light-error text-light-error'
            }`}
          >
            {createState.message}
          </p>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">Full Name *</span>
          <input name="name" required placeholder="e.g. Lorie Andelene Sariba" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">Email *</span>
          <input name="email" type="email" required placeholder="lorie@tgcsystems.ph" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">Role *</span>
          <select name="role" defaultValue="editor" className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm">
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">Initial Password (min 12 chars) *</span>
          <input name="password" type="password" required minLength={12} className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 text-body-sm" />
        </label>

        <button
          type="submit"
          disabled={isCreating}
          className="w-full py-2.5 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water disabled:opacity-60"
        >
          {isCreating ? 'Creating…' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}