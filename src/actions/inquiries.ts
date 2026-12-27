'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { requireRole } from '@/lib/auth-guard';
import { PACKAGES } from '@/lib/data';
import { isLiveDbEnabled } from '@/lib/data-mode';
import {
  assignInquiryWithAudit,
  createInquiryWithAudit,
  deleteInquiryWithAudit,
  updateInquiryDetailsWithAudit,
  updateInquiryStatusWithAudit,
} from '@/lib/inquiries-dal';
import {
  INQUIRY_STATUS_VALUES,
  inquiryEditSchema,
  presaleFormSchema,
  type InquiryStatus,
} from '@/lib/schemas';
import {
  checkRateLimit,
  isTurnstileConfigured,
  verifyTurnstileToken,
} from '@/lib/security';

export interface PresaleActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  referenceCode?: string;
  organizationName?: string;
  packageLabel?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitPresaleInquiryAction(
  _prevState: PresaleActionState,
  formData: FormData
): Promise<PresaleActionState> {
  if (!isLiveDbEnabled('inquiries')) {
    return {
      status: 'error',
      message: 'Live inquiry database mode is currently disabled.',
    };
  }

  // Silent honeypot check for basic bot submissions
  const honeypot = String(formData.get('companyWebsite') ?? '').trim();
  if (honeypot !== '') {
    return {
      status: 'error',
      message: 'Submission rejected by automated spam check.',
    };
  }

  const reqHeaders = await headers();
  const clientIp =
    reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    reqHeaders.get('x-real-ip') ??
    'unknown';
  const userAgent = reqHeaders.get('user-agent') ?? null;

  if (!checkRateLimit(`presale:${clientIp}`)) {
    return {
      status: 'error',
      message:
        'Too many requests from this network. Please wait a few minutes and try again.',
    };
  }

  const parsed = presaleFormSchema.safeParse({
    sector: formData.get('sector'),
    organizationName: formData.get('organizationName'),
    contactPerson: formData.get('contactPerson'),
    designation: formData.get('designation'),
    email: formData.get('email'),
    phone: formData.get('phone') ?? '',
    packageTier: formData.get('packageTier'),
    estimatedBeneficiaries: formData.get('estimatedBeneficiaries'),
    procurementPathway: formData.get('procurementPathway') ?? '',
    corridorNotes: formData.get('corridorNotes') ?? '',
    privacyConsent: formData.get('privacyConsent') === 'on',
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: 'error',
      message: 'Please review the highlighted fields and try again.',
      fieldErrors,
    };
  }

  // Enforce Cloudflare Turnstile whenever both keys are configured
  if (isTurnstileConfigured()) {
    const token = String(formData.get('cf-turnstile-response') ?? '').trim();
    const isHuman = await verifyTurnstileToken(token, 'presale_inquiry');
    if (!isHuman) {
      return {
        status: 'error',
        message: 'Security verification failed or expired. Please try again.',
        fieldErrors: { turnstileToken: 'Please complete the security check.' },
      };
    }
  }

  try {
    const saved = await createInquiryWithAudit(
      {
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
      },
      { ipAddress: clientIp, userAgent }
    );

    const pkg = PACKAGES.find((p) => p.value === parsed.data.packageTier);
    revalidatePath('/admin/inquiries');
    revalidatePath('/admin/audit-log');

    return {
      status: 'success',
      referenceCode: saved.referenceCode,
      organizationName: parsed.data.organizationName,
      packageLabel: pkg
        ? `${pkg.name} (${pkg.y1PriceLabel})`
        : parsed.data.packageTier,
      message: 'Pre-sell slot request recorded.',
    };
  } catch (err) {
    console.error('submitPresaleInquiryAction failed:', err);
    return {
      status: 'error',
      message:
        'We could not save your request right now. Please try again shortly or email tgcsystemssolutionsinc@gmail.com.',
    };
  }
}

export async function updateInquiryStatusAction(
  id: string,
  nextStatus: string
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireRole(['super_admin', 'ops']);

  if (
    !id ||
    !(INQUIRY_STATUS_VALUES as readonly string[]).includes(nextStatus)
  ) {
    return { ok: false, message: 'Invalid inquiry status value.' };
  }

  try {
    const updated = await updateInquiryStatusWithAudit(
      id,
      nextStatus as InquiryStatus,
      actor
    );
    revalidatePath('/admin/inquiries');
    revalidatePath('/admin/audit-log');
    return {
      ok: true,
      message: `Updated ${updated.referenceCode} (${updated.organizationName}) to ${nextStatus.replace('_', ' ')}.`,
    };
  } catch (err) {
    console.error('updateInquiryStatusAction failed:', err);
    return { ok: false, message: 'Could not update inquiry status.' };
  }
}

export async function assignInquiryAction(
  id: string,
  assignedToUserId: string
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireRole(['super_admin', 'ops']);
  if (!id) return { ok: false, message: 'Missing inquiry ID.' };

  const nextAssignee = assignedToUserId.trim() || null;

  try {
    const updated = await assignInquiryWithAudit(id, nextAssignee, actor);
    revalidatePath('/admin/inquiries');
    revalidatePath('/admin/audit-log');
    return {
      ok: true,
      message: updated.assigneeName
        ? `Assigned ${updated.referenceCode} to ${updated.assigneeName}.`
        : `Cleared assignee on ${updated.referenceCode}.`,
    };
  } catch (err) {
    console.error('assignInquiryAction failed:', err);
    return { ok: false, message: 'Could not update inquiry assignment.' };
  }
}

export async function updateInquiryDetailsAction(
  id: string,
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireRole(['super_admin', 'ops']);
  if (!isLiveDbEnabled('inquiries') || !id) {
    return { ok: false, message: 'Inquiry cannot be edited.' };
  }

  const parsed = inquiryEditSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, message: issue?.message ?? 'Check the fields and try again.' };
  }

  try {
    const ref = await updateInquiryDetailsWithAudit(id, parsed.data, actor);
    revalidatePath('/admin/inquiries');
    revalidatePath('/admin/audit-log');
    return { ok: true, message: `Saved ${ref}.` };
  } catch (err) {
    console.error('updateInquiryDetailsAction failed:', err);
    return { ok: false, message: 'Could not save the inquiry.' };
  }
}

export async function deleteInquiryAction(
  id: string
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireRole(['super_admin']);
  if (!isLiveDbEnabled('inquiries') || !id) {
    return { ok: false, message: 'Inquiry cannot be deleted.' };
  }

  try {
    const ref = await deleteInquiryWithAudit(id, actor);
    revalidatePath('/admin/inquiries');
    revalidatePath('/admin/audit-log');
    return { ok: true, message: `Deleted ${ref}.` };
  } catch (err) {
    console.error('deleteInquiryAction failed:', err);
    return { ok: false, message: 'Could not delete the inquiry.' };
  }
}
