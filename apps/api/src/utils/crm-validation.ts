import {
  ALLOWED_CRM_STATUSES,
  ALLOWED_DATA_SOURCES,
  CRM_FIELDS,
  createEmptyCrmLead,
  type CrmLead,
} from '@/types/crm';

function normalize(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function hasContactInfo(lead: CrmLead): boolean {
  return Boolean(lead.email || lead.mobile_without_country_code);
}

export function sanitizeCrmLead(raw: Record<string, unknown>): CrmLead | null {
  const lead = createEmptyCrmLead();

  for (const field of CRM_FIELDS) {
    lead[field] = normalize(raw[field]);
  }

  if (ALLOWED_CRM_STATUSES.includes(lead.crm_status as (typeof ALLOWED_CRM_STATUSES)[number])) {
    // keep valid status
  } else {
    lead.crm_status = '';
  }

  if (ALLOWED_DATA_SOURCES.includes(lead.data_source as (typeof ALLOWED_DATA_SOURCES)[number])) {
    // keep valid source
  } else {
    lead.data_source = '';
  }

  if (!hasContactInfo(lead)) {
    return null;
  }

  return lead;
}

export function sanitizeCrmLeads(rawLeads: unknown[]): { leads: CrmLead[]; skippedCount: number } {
  const leads: CrmLead[] = [];
  let skippedCount = 0;

  for (const raw of rawLeads) {
    if (!raw || typeof raw !== 'object') {
      skippedCount += 1;
      continue;
    }

    const lead = sanitizeCrmLead(raw as Record<string, unknown>);

    if (!lead) {
      skippedCount += 1;
      continue;
    }

    leads.push(lead);
  }

  return { leads, skippedCount };
}
