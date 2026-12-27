import { z } from 'zod';

export const SECTOR_VALUES = ['public', 'private'] as const;

export const PACKAGE_VALUES = [
  'pilot-poc',
  'starter-1',
  'standard-3',
  'citywide-5',
] as const;

export const INQUIRY_STATUS_VALUES = [
  'new',
  'contacted',
  'pilot_scheduled',
  'proposal_sent',
  'won',
  'archived',
] as const;

export const presaleFormSchema = z.object({
  sector: z.enum(SECTOR_VALUES, {
    error: 'Please select Public or Private sector.',
  }),
  organizationName: z
    .string({ error: 'Enter your agency or organization name.' })
    .trim()
    .min(2, { error: 'Organization name must be at least 2 characters.' })
    .max(160, { error: 'Organization name is too long.' }),
  contactPerson: z
    .string({ error: 'Enter the primary contact person.' })
    .trim()
    .min(2, { error: 'Contact person must be at least 2 characters.' })
    .max(120, { error: 'Contact person name is too long.' }),
  designation: z
    .string({ error: 'Enter your role or designation.' })
    .trim()
    .min(2, { error: 'Designation must be at least 2 characters.' })
    .max(120, { error: 'Designation is too long.' }),
  email: z
    .email({ error: 'Enter a valid official email address.' })
    .trim()
    .max(160, { error: 'Email address is too long.' }),
  phone: z
    .string()
    .trim()
    .max(40, { error: 'Phone number is too long.' })
    .refine(
      (val) => val === '' || /^[0-9+\-()\s]{7,40}$/.test(val),
      { error: 'Enter a valid phone or mobile number.' }
    ),
  packageTier: z.enum(PACKAGE_VALUES, {
    error: 'Select a valid deployment package.',
  }),
  estimatedBeneficiaries: z.coerce
    .number({ error: 'Enter an estimated number of beneficiaries.' })
    .int({ error: 'Beneficiaries must be a whole number.' })
    .min(1, { error: 'Enter at least 1 beneficiary.' })
    .max(1_000_000, { error: 'Estimated count exceeds the supported range.' }),
  procurementPathway: z
    .string()
    .trim()
    .max(120, { error: 'Procurement note is too long.' }),
  corridorNotes: z
    .string()
    .trim()
    .max(1500, { error: 'Keep corridor notes under 1,500 characters.' }),
  privacyConsent: z.literal(true, {
    error: 'Please accept the RA 10173 Data Privacy Notice to submit.',
  }),
});

export const inquiryEditSchema = presaleFormSchema.omit({ privacyConsent: true });
export type InquiryEditInput = z.infer<typeof inquiryEditSchema>;

// Reuse on the server later when Cloudflare Turnstile is re-enabled
export const presaleInquirySchema = presaleFormSchema.extend({
  turnstileToken: z
    .string({ error: 'Please complete the security verification.' })
    .trim()
    .min(1, { error: 'Please complete the security verification.' })
    .max(2048, { error: 'Invalid verification token.' }),
});

export type PresaleFormInput = z.infer<typeof presaleFormSchema>;
export type InquiryStatus = (typeof INQUIRY_STATUS_VALUES)[number];
