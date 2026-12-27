'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { deleteInquiryAction, updateInquiryDetailsAction } from '@/actions/inquiries';
import { PACKAGES } from '@/lib/data';
import type { LiveInquiryRow } from '@/lib/inquiries-dal';

type Result = { ok: boolean; message: string };

const field =
  'w-full px-3 py-2 rounded-control border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface';
const primary =
  'px-gutter-md py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water disabled:opacity-60';
const secondary =
  'px-gutter-md py-2 rounded-control border border-light-outline-variant text-light-primary font-label text-label-sm disabled:opacity-60';
const danger =
  'px-gutter-md py-2 rounded-control bg-light-error text-light-on-error font-label text-label-sm disabled:opacity-60';

const TEXT_FIELDS = [
  ['organizationName', 'Organization', 'text'],
  ['contactPerson', 'Contact person', 'text'],
  ['designation', 'Designation', 'text'],
  ['email', 'Email', 'email'],
  ['phone', 'Phone', 'tel'],
  ['estimatedBeneficiaries', 'Estimated beneficiaries', 'number'],
  ['procurementPathway', 'Procurement pathway', 'text'],
] as const;

export function InquiryRecordActions({
  inquiry,
  canDelete,
  onSaved,
  onDeleted,
}: {
  inquiry: LiveInquiryRow;
  canDelete: boolean;
  onSaved: (result: Result) => void;
  onDeleted: (result: Result) => void;
}) {
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  function show(next: typeof mode) {
    setError('');
    setMode(next);
  }

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateInquiryDetailsAction(inquiry.id, formData);
      if (!res.ok) return setError(res.message);
      show('view');
      onSaved(res);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteInquiryAction(inquiry.id);
      if (!res.ok) return setError(res.message);
      onDeleted(res);
    });
  }

  return (
    <div className="flex flex-col gap-gutter-sm">
      {error && (
        <p role="alert" className="text-body-sm text-light-error">{error}</p>
      )}

      {mode === 'view' && (
        <div className="flex gap-gutter-sm">
          <button type="button" className={secondary} onClick={() => show('edit')}>
            Edit details
          </button>
          {canDelete && (
            <button type="button" className={secondary} onClick={() => show('delete')}>
              Delete inquiry
            </button>
          )}
        </div>
      )}

      {mode === 'edit' && (
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          {TEXT_FIELDS.map(([name, label, type]) => (
            <label key={name} className="text-label-sm text-light-on-surface-variant">
              {label}
              <input className={field} name={name} type={type} defaultValue={inquiry[name]} />
            </label>
          ))}
          <label className="text-label-sm text-light-on-surface-variant">
            Sector
            <select className={field} name="sector" defaultValue={inquiry.sector}>
              <option value="public">Public / LGU</option>
              <option value="private">Private Enterprise</option>
            </select>
          </label>
          <label className="text-label-sm text-light-on-surface-variant">
            Package
            <select className={field} name="packageTier" defaultValue={inquiry.packageTier}>
              {PACKAGES.map((p) => (
                <option key={p.value} value={p.value}>{p.name}</option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2 text-label-sm text-light-on-surface-variant">
            Corridor notes
            <textarea className={field} name="corridorNotes" rows={3} defaultValue={inquiry.corridorNotes} />
          </label>
          <div className="sm:col-span-2 flex gap-gutter-sm">
            <button type="submit" className={primary} disabled={isPending}>
              {isPending ? 'Saving…' : 'Save changes'}
            </button>
            <button type="button" className={secondary} disabled={isPending} onClick={() => show('view')}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {mode === 'delete' && (
        <div className="flex flex-col gap-gutter-sm">
          <p className="text-body-sm text-light-on-surface">
            Permanently delete {inquiry.referenceCode}? This cannot be undone.
          </p>
          <div className="flex gap-gutter-sm">
            <button type="button" className={danger} disabled={isPending} onClick={handleDelete}>
              {isPending ? 'Deleting…' : 'Delete permanently'}
            </button>
            <button type="button" className={secondary} disabled={isPending} onClick={() => show('view')}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
