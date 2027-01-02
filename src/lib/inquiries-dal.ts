import 'server-only';
import type { InquiryEditInput } from './schemas';
import crypto from 'node:crypto';
import { recordAuditEvent } from './audit';
import type { VerifiedActor } from './auth-guard';
import { dbQuery, sql, toBool, toDbTimestamp, toIsoString, withTransaction } from './db';
import {
  INQUIRY_STATUS_VALUES,
  SECTOR_VALUES,
  type InquiryStatus,
  type PresaleFormInput,
} from './schemas';
import { generateReferenceCode } from './security';

export interface LiveInquiryRow {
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
  assignedToUserId: string | null;
  assignedToName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryMetrics {
  total: number;
  publicCount: number;
  activePipeline: number;
  beneficiaries: number;
}

export interface InquiryFilters {
  search?: string;
  sector?: string;
  status?: string;
  limit?: number;
}

export interface AssignableOperator {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface RawInquiryRecord {
  id: string;
  reference_code: string;
  sector: 'public' | 'private';
  organization_name: string;
  contact_person: string;
  designation: string;
  email: string;
  phone: string | null;
  package_tier: PresaleFormInput['packageTier'];
  estimated_beneficiaries: number | string;
  procurement_pathway: string | null;
  corridor_notes: string | null;
  status: InquiryStatus;
  assigned_to_user_id: string | null;
  assigned_to_name: string | null;
  created_at: unknown;
  updated_at: unknown;
}

function normalizeFilters(filters: InquiryFilters) {
  const search = (filters.search ?? '').trim().slice(0, 120);
  const rawSector = (filters.sector ?? '').trim();
  const sector = (SECTOR_VALUES as readonly string[]).includes(rawSector)
    ? rawSector
    : '';
  const rawStatus = (filters.status ?? '').trim();
  const status = (INQUIRY_STATUS_VALUES as readonly string[]).includes(rawStatus)
    ? rawStatus
    : '';
  const limit = Math.min(Math.max(Number(filters.limit ?? 200), 1), 1000);
  return { search, likeTerm: `%${search}%`, sector, status, limit };
}

function mapInquiryRow(r: RawInquiryRecord): LiveInquiryRow {
  return {
    id: r.id,
    referenceCode: r.reference_code,
    sector: r.sector,
    organizationName: r.organization_name,
    contactPerson: r.contact_person,
    designation: r.designation,
    email: r.email,
    phone: r.phone ?? '',
    packageTier: r.package_tier,
    estimatedBeneficiaries: Number(r.estimated_beneficiaries ?? 0),
    procurementPathway: r.procurement_pathway ?? '',
    corridorNotes: r.corridor_notes ?? '',
    status: r.status,
    assignedToUserId: r.assigned_to_user_id,
    assignedToName: r.assigned_to_name,
    createdAt: toIsoString(r.created_at) ?? new Date().toISOString(),
    updatedAt: toIsoString(r.updated_at) ?? new Date().toISOString(),
  };
}

export async function createInquiryWithAudit(
  data: Omit<PresaleFormInput, 'privacyConsent'>,
  meta: { ipAddress?: string | null; userAgent?: string | null }
): Promise<{ id: string; referenceCode: string }> {
  const id = crypto.randomUUID();
  const referenceCode = generateReferenceCode();

  await withTransaction(async (tx) => {
    const now = toDbTimestamp(new Date(), tx.dialect);

    await tx.query(sql`
      INSERT INTO inquiries (
        id, reference_code, sector, organization_name, contact_person,
        designation, email, phone, package_tier, estimated_beneficiaries,
        procurement_pathway, corridor_notes, status,
        privacy_consent_at, created_at, updated_at
      ) VALUES (
        ${id}, ${referenceCode}, ${data.sector}, ${data.organizationName},
        ${data.contactPerson}, ${data.designation}, ${data.email},
        ${data.phone || null}, ${data.packageTier}, ${data.estimatedBeneficiaries},
        ${data.procurementPathway || null}, ${data.corridorNotes || null},
        ${'new'}, ${now}, ${now}, ${now}
      )
    `);

    // Omit personal email/phone from audit_logs for RA 10173 data minimization
    await recordAuditEvent(
      {
        actorEmail: 'public-presale-form',
        actorRole: 'public',
        action: 'inquiry.create',
        entityType: 'inquiry',
        entityId: id,
        summary: `New ${data.sector} inquiry ${referenceCode} from ${data.organizationName} (${data.packageTier}).`,
        beforeState: null,
        afterState: {
          referenceCode,
          sector: data.sector,
          organizationName: data.organizationName,
          packageTier: data.packageTier,
          estimatedBeneficiaries: data.estimatedBeneficiaries,
        },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
      tx
    );
  });

  return { id, referenceCode };
}

export async function listInquiries(
  filters: InquiryFilters = {}
): Promise<LiveInquiryRow[]> {
  const { search, likeTerm, sector, status, limit } = normalizeFilters(filters);

  const { rows } = await dbQuery<RawInquiryRecord>(sql`
    SELECT
      i.id, i.reference_code, i.sector, i.organization_name, i.contact_person,
      i.designation, i.email, i.phone, i.package_tier, i.estimated_beneficiaries,
      i.procurement_pathway, i.corridor_notes, i.status, i.assigned_to_user_id,
      u.name AS assigned_to_name, i.created_at, i.updated_at
    FROM inquiries i
    LEFT JOIN users u ON u.id = i.assigned_to_user_id
    WHERE (${sector} = '' OR i.sector = ${sector})
      AND (${status} = '' OR i.status = ${status})
      AND (
        ${search} = ''
        OR LOWER(i.reference_code) LIKE LOWER(${likeTerm})
        OR LOWER(i.organization_name) LIKE LOWER(${likeTerm})
        OR LOWER(i.contact_person) LIKE LOWER(${likeTerm})
        OR LOWER(i.email) LIKE LOWER(${likeTerm})
        OR LOWER(COALESCE(i.corridor_notes, '')) LIKE LOWER(${likeTerm})
      )
    ORDER BY i.created_at DESC
    LIMIT ${limit}
  `);

  return rows.map(mapInquiryRow);
}

export async function getInquiryMetrics(): Promise<InquiryMetrics> {
  const { rows } = await dbQuery<{
    total: number | string;
    public_count: number | string;
    active_pipeline: number | string;
    beneficiaries: number | string;
  }>(sql`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN sector = 'public' THEN 1 ELSE 0 END) AS public_count,
      SUM(CASE WHEN status IN ('pilot_scheduled', 'proposal_sent') THEN 1 ELSE 0 END) AS active_pipeline,
      COALESCE(SUM(estimated_beneficiaries), 0) AS beneficiaries
    FROM inquiries
  `);

  const row = rows[0];
  return {
    total: Number(row?.total ?? 0),
    publicCount: Number(row?.public_count ?? 0),
    activePipeline: Number(row?.active_pipeline ?? 0),
    beneficiaries: Number(row?.beneficiaries ?? 0),
  };
}

export async function listAssignableOperators(): Promise<AssignableOperator[]> {
  const { rows } = await dbQuery<{
    id: string;
    name: string;
    email: string;
    role: string;
    is_active: unknown;
  }>(sql`
    SELECT id, name, email, role, is_active
    FROM users
    WHERE is_active = ${true}
      AND role IN ('super_admin', 'ops')
    ORDER BY name ASC
  `);

  return rows
    .filter((r) => toBool(r.is_active))
    .map((r) => ({ id: r.id, name: r.name, email: r.email, role: r.role }));
}

export async function updateInquiryStatusWithAudit(
  id: string,
  nextStatus: InquiryStatus,
  actor: VerifiedActor
): Promise<{ referenceCode: string; organizationName: string }> {
  let meta = { referenceCode: '', organizationName: '' };

  await withTransaction(async (tx) => {
    const existing = await tx.query<{
      reference_code: string;
      organization_name: string;
      status: string;
    }>(sql`
      SELECT reference_code, organization_name, status
      FROM inquiries
      WHERE id = ${id}
      LIMIT 1
    `);

    const before = existing.rows[0];
    if (!before) throw new Error('INQUIRY_NOT_FOUND');

    meta = {
      referenceCode: before.reference_code,
      organizationName: before.organization_name,
    };

    const now = toDbTimestamp(new Date(), tx.dialect);
    await tx.query(sql`
      UPDATE inquiries
      SET status = ${nextStatus}, updated_at = ${now}
      WHERE id = ${id}
    `);

    await recordAuditEvent(
      {
        actorUserId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'inquiry.status_update',
        entityType: 'inquiry',
        entityId: id,
        summary: `Updated inquiry ${before.reference_code} (${before.organization_name}) status: ${before.status} → ${nextStatus}.`,
        beforeState: { status: before.status },
        afterState: { status: nextStatus },
        ipAddress: actor.ip,
        userAgent: actor.userAgent,
      },
      tx
    );
  });

  return meta;
}

export async function assignInquiryWithAudit(
  id: string,
  assignedToUserId: string | null,
  actor: VerifiedActor
): Promise<{ referenceCode: string; assigneeName: string | null }> {
  let result: { referenceCode: string; assigneeName: string | null } = {
    referenceCode: '',
    assigneeName: null,
  };

  await withTransaction(async (tx) => {
    const existing = await tx.query<{
      reference_code: string;
      organization_name: string;
      assigned_to_user_id: string | null;
    }>(sql`
      SELECT reference_code, organization_name, assigned_to_user_id
      FROM inquiries
      WHERE id = ${id}
      LIMIT 1
    `);

    const before = existing.rows[0];
    if (!before) throw new Error('INQUIRY_NOT_FOUND');

    let assigneeName: string | null = null;
    if (assignedToUserId) {
      const targetUser = await tx.query<{
        id: string;
        name: string;
        is_active: unknown;
      }>(sql`
        SELECT id, name, is_active FROM users WHERE id = ${assignedToUserId} LIMIT 1
      `);
      const u = targetUser.rows[0];
      if (!u || !toBool(u.is_active)) throw new Error('INVALID_ASSIGNEE');
      assigneeName = u.name;
    }

    const now = toDbTimestamp(new Date(), tx.dialect);
    await tx.query(sql`
      UPDATE inquiries
      SET assigned_to_user_id = ${assignedToUserId}, updated_at = ${now}
      WHERE id = ${id}
    `);

    await recordAuditEvent(
      {
        actorUserId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'inquiry.assign',
        entityType: 'inquiry',
        entityId: id,
        summary: assigneeName
          ? `Assigned inquiry ${before.reference_code} to ${assigneeName}.`
          : `Unassigned inquiry ${before.reference_code}.`,
        beforeState: { assignedToUserId: before.assigned_to_user_id },
        afterState: { assignedToUserId },
        ipAddress: actor.ip,
        userAgent: actor.userAgent,
      },
      tx
    );

    result = { referenceCode: before.reference_code, assigneeName };
  });

  return result;
}

export async function updateInquiryDetailsWithAudit(
  id: string,
  data: InquiryEditInput,
  actor: VerifiedActor
): Promise<string> {
  let referenceCode = '';

  await withTransaction(async (tx) => {
    const { rows } = await tx.query<Record<string, unknown>>(sql`
      SELECT reference_code, sector, organization_name, contact_person, designation,
             email, phone, package_tier, estimated_beneficiaries,
             procurement_pathway, corridor_notes
      FROM inquiries WHERE id = ${id} LIMIT 1
    `);
    const before = rows[0];
    if (!before) throw new Error('INQUIRY_NOT_FOUND');
    referenceCode = String(before.reference_code);

    const pairs: [string, unknown, unknown][] = [
      ['sector', before.sector, data.sector],
      ['organizationName', before.organization_name, data.organizationName],
      ['contactPerson', before.contact_person, data.contactPerson],
      ['designation', before.designation, data.designation],
      ['email', before.email, data.email],
      ['phone', before.phone, data.phone],
      ['packageTier', before.package_tier, data.packageTier],
      ['estimatedBeneficiaries', before.estimated_beneficiaries, data.estimatedBeneficiaries],
      ['procurementPathway', before.procurement_pathway, data.procurementPathway],
      ['corridorNotes', before.corridor_notes, data.corridorNotes],
    ];
    const changedFields = pairs
      .filter(([, a, b]) => String(a ?? '') !== String(b ?? ''))
      .map(([name]) => name);
    if (changedFields.length === 0) return;

    const now = toDbTimestamp(new Date(), tx.dialect);
    await tx.query(sql`
      UPDATE inquiries
      SET sector = ${data.sector},
          organization_name = ${data.organizationName},
          contact_person = ${data.contactPerson},
          designation = ${data.designation},
          email = ${data.email},
          phone = ${data.phone || null},
          package_tier = ${data.packageTier},
          estimated_beneficiaries = ${data.estimatedBeneficiaries},
          procurement_pathway = ${data.procurementPathway || null},
          corridor_notes = ${data.corridorNotes || null},
          updated_at = ${now}
      WHERE id = ${id}
    `);

    // Field names only, so personal data is not copied into the audit log
    await recordAuditEvent(
      {
        actorUserId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'inquiry.update',
        entityType: 'inquiry',
        entityId: id,
        summary: `Edited inquiry ${referenceCode}.`,
        afterState: { changedFields },
        ipAddress: actor.ip,
        userAgent: actor.userAgent,
      },
      tx
    );
  });

  return referenceCode;
}

export async function deleteInquiryWithAudit(
  id: string,
  actor: VerifiedActor
): Promise<string> {
  let referenceCode = '';

  await withTransaction(async (tx) => {
    const { rows } = await tx.query<{ reference_code: string }>(sql`
      SELECT reference_code FROM inquiries WHERE id = ${id} LIMIT 1
    `);
    if (!rows[0]) throw new Error('INQUIRY_NOT_FOUND');
    referenceCode = rows[0].reference_code;

    await tx.query(sql`DELETE FROM inquiries WHERE id = ${id}`);

    await recordAuditEvent(
      {
        actorUserId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'inquiry.delete',
        entityType: 'inquiry',
        entityId: id,
        summary: `Deleted inquiry ${referenceCode}.`,
        ipAddress: actor.ip,
        userAgent: actor.userAgent,
      },
      tx
    );
  });

  return referenceCode;
}
