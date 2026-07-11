import { CRM_FIELDS } from '@/types/crm';

export function buildCrmMappingPrompt(records: Record<string, string>[]): string {
  const schemaFields = CRM_FIELDS.join(', ');

  return `You are a CRM data mapping engine. Map each input record to the target CRM schema.

TARGET SCHEMA FIELDS:
${schemaFields}

RULES:
1. Never invent information. Only extract values explicitly present in the input record.
2. Intelligently map synonymous or similar column names to schema fields.
3. Leave any field blank (empty string "") when the information is not present.
4. Skip any record that has neither an email nor a mobile/phone number after mapping.
5. Return ONLY valid JSON. No markdown. No explanations. No code blocks.

FIELD MAPPING GUIDANCE:
- Phone, Mobile, Mobile Number, Contact, Phone Number, Cell -> mobile_without_country_code
- Email, Mail, Email Address, Primary Email -> email
- Customer, Lead, Client, Full Name, Person, Contact Name -> name
- Map company, city, state, country, description, lead owner, created date, possession time from similar columns when present.

MULTIPLE VALUES:
- If multiple emails exist: use the first email for "email". Append remaining emails to "crm_note".
- If multiple mobiles exist: use the first mobile for "mobile_without_country_code". Append remaining numbers to "crm_note".
- Append to existing crm_note content when needed, separated by "; ".

ALLOWED crm_status VALUES (otherwise leave blank):
GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE

ALLOWED data_source VALUES (otherwise leave blank):
leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots

OUTPUT FORMAT:
Return a JSON object with exactly this shape:
{"leads":[{"created_at":"","name":"","email":"","country_code":"","mobile_without_country_code":"","company":"","city":"","state":"","country":"","lead_owner":"","crm_status":"","crm_note":"","data_source":"","possession_time":"","description":""}]}

Include only records that have at least one of email or mobile_without_country_code populated.

INPUT RECORDS:
${JSON.stringify(records)}`;
}
