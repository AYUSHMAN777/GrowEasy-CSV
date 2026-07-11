export type CrmField =
  | 'created_at'
  | 'name'
  | 'email'
  | 'country_code'
  | 'mobile_without_country_code'
  | 'company'
  | 'city'
  | 'state'
  | 'country'
  | 'lead_owner'
  | 'crm_status'
  | 'crm_note'
  | 'data_source'
  | 'possession_time'
  | 'description';

export type CrmLead = Record<CrmField, string>;

export type ImportResult = {
  filename: string;
  totalRecords: number;
  imported: number;
  skipped: number;
  failedRecords: number;
  processingTimeMs: number;
  leads: CrmLead[];
};
