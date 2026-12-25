import { PACKAGES } from './data';
import type { InquiryStatus, PresaleFormInput } from './schemas';

export const MOCK_STORAGE_KEY = 'baha_mock_inquiries_v1';
export const MOCK_AUTH_KEY = 'baha_mock_admin_session_v1';

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  pilot_scheduled: 'Pilot Scheduled',
  proposal_sent: 'Proposal Sent',
  won: 'Won / Deployed',
  archived: 'Archived',
};

export interface MockInquiry {
  id: string;
  referenceCode: string;
  sector: 'public' | 'private';
  organizationName: string;
  contactPerson: string;
  designation: string;
  email: string;
  phone: string;
  packageTier: PresaleFormInput['packageTier'];
  estimatedBeneficiaries: number;
  procurementPathway: string;
  corridorNotes: string;
  status: InquiryStatus;
  createdAt: string; // ISO string
  isDemoSeed?: boolean;
}

export const SEED_INQUIRIES: MockInquiry[] = [
  {
    id: 'seed-01',
    referenceCode: 'BAHA-2026-DEMO01',
    sector: 'public',
    organizationName: 'Naga City CDRRMO (Mock)',
    contactPerson: 'Elena Santos (Mock)',
    designation: 'LDRRM Officer III',
    email: 'cdrrmo-demo@example.gov.ph',
    phone: '+63 900 000 0101',
    packageTier: 'standard-3',
    estimatedBeneficiaries: 12000,
    procurementPathway: 'LDRRMF · Verify RA 12009 mode with BAC',
    corridorNotes: 'Priority flood corridors: Roxas Ave (North), Panganiban Dr, and Rizal St Tabuco.',
    status: 'pilot_scheduled',
    createdAt: '2026-12-21T02:15:00.000Z',
    isDemoSeed: true,
  },
  {
    id: 'seed-02',
    referenceCode: 'BAHA-2026-DEMO02',
    sector: 'public',
    organizationName: 'Pili Municipal DRRMO (Mock)',
    contactPerson: 'Ramon Reyes (Mock)',
    designation: 'DRRM Coordinator',
    email: 'pili-drrmo-demo@example.gov.ph',
    phone: '+63 900 000 0102',
    packageTier: 'pilot-poc',
    estimatedBeneficiaries: 8500,
    procurementPathway: 'LDRRMF 70% Preparedness Track',
    corridorNotes: 'Requesting a 30–60 day corridor PoC near the Maharlika Highway low-lying junction.',
    status: 'proposal_sent',
    createdAt: '2026-12-20T06:40:00.000Z',
    isDemoSeed: true,
  },
  {
    id: 'seed-03',
    referenceCode: 'BAHA-2026-DEMO03',
    sector: 'private',
    organizationName: 'Centro Naga Logistics (Mock)',
    contactPerson: 'Paolo Cruz (Mock)',
    designation: 'Fleet Operations Manager',
    email: 'fleet-demo@example.com',
    phone: '+63 900 000 0103',
    packageTier: 'starter-1',
    estimatedBeneficiaries: 450,
    procurementPathway: 'Annual Fleet Operations Budget',
    corridorNotes: 'Morning dispatch route exits CBD II toward Calauag and Magsaysay Ave.',
    status: 'new',
    createdAt: '2026-12-23T01:10:00.000Z',
    isDemoSeed: true,
  },
  {
    id: 'seed-04',
    referenceCode: 'BAHA-2026-DEMO04',
    sector: 'private',
    organizationName: 'Bicol Shift Operations Hub (Mock)',
    contactPerson: 'Andrea Lim (Mock)',
    designation: 'Site Facilities Lead',
    email: 'facilities-demo@example.com',
    phone: '+63 900 000 0104',
    packageTier: 'standard-3',
    estimatedBeneficiaries: 1200,
    procurementPathway: 'BPO Continuity / CSR Budget',
    corridorNotes: 'Need shift-change advisories 60 minutes prior to evening rain peaks.',
    status: 'contacted',
    createdAt: '2026-12-19T08:05:00.000Z',
    isDemoSeed: true,
  },
  {
    id: 'seed-05',
    referenceCode: 'BAHA-2026-DEMO05',
    sector: 'public',
    organizationName: 'Iriga City Engineering Office (Mock)',
    contactPerson: 'Victor Ramos (Mock)',
    designation: 'City Engineer',
    email: 'iriga-eng-demo@example.gov.ph',
    phone: '+63 900 000 0105',
    packageTier: 'citywide-5',
    estimatedBeneficiaries: 6000,
    procurementPathway: 'FY 2027 Annual Investment Plan',
    corridorNotes: 'Multi-barangay baseline mapping and drainage monitoring request.',
    status: 'won',
    createdAt: '2026-12-14T03:20:00.000Z',
    isDemoSeed: true,
  },
  {
    id: 'seed-06',
    referenceCode: 'BAHA-2026-DEMO06',
    sector: 'private',
    organizationName: 'Magsaysay Retail Group (Mock)',
    contactPerson: 'Tessa Torres (Mock)',
    designation: 'Regional Admin Officer',
    email: 'retail-demo@example.com',
    phone: '',
    packageTier: 'pilot-poc',
    estimatedBeneficiaries: 3500,
    procurementPathway: 'Quarterly Facilities Review',
    corridorNotes: 'Deferred to Q2 2027 branch renovation schedule.',
    status: 'archived',
    createdAt: '2026-12-10T04:50:00.000Z',
    isDemoSeed: true,
  },
];

export function getPackageLabel(tier: PresaleFormInput['packageTier']): string {
  const match = PACKAGES.find((p) => p.value === tier);
  return match ? `${match.name} (${match.y1PriceLabel})` : tier;
}

export function loadMockInquiries(): MockInquiry[] {
  if (typeof window === 'undefined') return SEED_INQUIRIES;

  try {
    const raw = window.localStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(SEED_INQUIRIES));
      return SEED_INQUIRIES;
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MockInquiry[]) : SEED_INQUIRIES;
  } catch {
    return SEED_INQUIRIES;
  }
}

export function saveMockInquiries(items: MockInquiry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors during demo prototyping
  }
}

export function generateMockRefCode(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
    bytes[2] = Math.floor(Math.random() * 256);
  }
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `BAHA-${year}-${suffix}`;
}

export function createMockInquiry(
  data: Omit<PresaleFormInput, 'privacyConsent'>
): MockInquiry {
  const current = loadMockInquiries();
  const newItem: MockInquiry = {
    id: `mock-${Date.now()}`,
    referenceCode: generateMockRefCode(),
    sector: data.sector,
    organizationName: data.organizationName,
    contactPerson: data.contactPerson,
    designation: data.designation,
    email: data.email,
    phone: data.phone,
    packageTier: data.packageTier,
    estimatedBeneficiaries: data.estimatedBeneficiaries,
    procurementPathway: data.procurementPathway,
    corridorNotes: data.corridorNotes,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  const next = [newItem, ...current];
  saveMockInquiries(next);
  return newItem;
}

export function updateMockInquiryStatus(
  id: string,
  status: InquiryStatus
): MockInquiry[] {
  const current = loadMockInquiries();
  const next = current.map((item) =>
    item.id === id ? { ...item, status } : item
  );
  saveMockInquiries(next);
  return next;
}

export function resetMockInquiries(): MockInquiry[] {
  saveMockInquiries(SEED_INQUIRIES);
  return SEED_INQUIRIES;
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadFilteredCsv(rows: MockInquiry[]): void {
  const header = [
    'Reference Code',
    'Date Submitted',
    'Sector',
    'Organization',
    'Contact Person',
    'Designation',
    'Email',
    'Phone',
    'Package Tier',
    'Est. Beneficiaries',
    'Procurement Pathway',
    'Status',
    'Corridor Notes',
  ];

  const lines = [
    header.map(sanitizeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.referenceCode,
        row.createdAt,
        row.sector === 'public' ? 'Public / LGU' : 'Private Enterprise',
        row.organizationName,
        row.contactPerson,
        row.designation,
        row.email,
        row.phone,
        getPackageLabel(row.packageTier),
        row.estimatedBeneficiaries,
        row.procurementPathway,
        INQUIRY_STATUS_LABELS[row.status],
        row.corridorNotes,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    ),
  ];

  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `baha-mock-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}