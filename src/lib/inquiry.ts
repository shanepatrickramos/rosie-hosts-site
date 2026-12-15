/**
 * The "Check my date" inquiry: field names, option lists, the PH mobile normaliser, the validator
 * and the CRM payload. Shared by the booking form (browser) and /api/inquiry (server), so both
 * sides always agree on what a valid lead looks like. No DOM or Node APIs in here.
 */

/* --------------------------------------------------------------------------
   Options
   -------------------------------------------------------------------------- */
export const INQUIRY_EVENT_TYPES = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'debut', label: 'Debut' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'other', label: 'Something else' },
] as const;
export type InquiryEventType = (typeof INQUIRY_EVENT_TYPES)[number]['value'];

export const GUEST_RANGES = [
  { value: 'up-to-50', label: 'Up to 50 guests' },
  { value: '50-100', label: '50 to 100 guests' },
  { value: '100-150', label: '100 to 150 guests' },
  { value: '150-250', label: '150 to 250 guests' },
  { value: '250-400', label: '250 to 400 guests' },
  { value: '400-plus', label: '400+ guests' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const;

export const CONTACT_METHODS = [
  { value: 'messenger', label: 'Messenger' },
  { value: 'viber', label: 'Viber' },
  { value: 'call', label: 'Call' },
  { value: 'email', label: 'Email' },
] as const;

export const PACKAGE_OPTIONS = [
  { value: 'essentials', label: 'Essentials' },
  { value: 'signature', label: 'Signature' },
  { value: 'vip', label: 'VIP' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const;

// {{TODO: confirm the budget ranges with Rosie (they should line up with the package prices)}}
export const BUDGET_RANGES = [
  { value: 'tier-1', label: 'Under ₱{{TODO: 15,000}}' },
  { value: 'tier-2', label: '₱{{TODO: 15,000}} to ₱{{TODO: 25,000}}' },
  { value: 'tier-3', label: '₱{{TODO: 25,000}} to ₱{{TODO: 40,000}}' },
  { value: 'tier-4', label: '₱{{TODO: 40,000}} and up' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const;

export const HOW_FOUND = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'referral', label: 'A friend referred me' },
  { value: 'google', label: 'Google' },
  { value: 'saw-at-event', label: 'Saw you at an event' },
  { value: 'other', label: 'Other' },
] as const;

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/**
 * The honeypot. Real people never see or fill it. The name is deliberately meaningless: a name like
 * "company_website" invites browser/password-manager autofill, and a filled trap drops a real lead.
 */
export const HONEYPOT = 'rh_hp_x';

/** sessionStorage key for the in-progress form. */
export const STORAGE_KEY = 'rh-inquiry-v1';

/** Every field the form submits (besides the honeypot and UTMs). */
export const FIELDS = [
  'eventType',
  'eventOther',
  'eventDate',
  'dateFlexible',
  'roughMonth',
  'venue',
  'guests',
  'startTime',
  'name',
  'mobile',
  'email',
  'preferredContact',
  'package',
  'budget',
  'notes',
  'howFound',
  'page',
] as const;
export type Field = (typeof FIELDS)[number];
export type InquiryValues = Record<Field, string>;
export type FieldErrors = Partial<Record<Field, string>>;

/** Which fields live on which step (the form and the server agree on this). */
export const STEPS: { title: string; short: string; fields: Field[] }[] = [
  { title: "What's the celebration?", short: 'The what', fields: ['eventType', 'eventOther', 'eventDate', 'dateFlexible', 'roughMonth'] },
  { title: "Where's the party?", short: 'The where', fields: ['venue', 'guests', 'startTime'] },
  { title: 'How do I reach you?', short: 'You', fields: ['name', 'mobile', 'email', 'preferredContact'] },
  { title: 'A few last details.', short: 'The extras', fields: ['package', 'budget', 'notes', 'howFound'] },
];

const MAX_LEN: Partial<Record<Field, number>> = {
  eventOther: 80,
  roughMonth: 60,
  venue: 120,
  name: 100,
  email: 160,
  notes: 2000,
  page: 300,
};
export const NOTES_MAX = MAX_LEN.notes!;

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
const oneOf = <T extends readonly { value: string }[]>(list: T, v: string) => list.some((o) => o.value === v);
export const labelFor = <T extends readonly { value: string; label: string }[]>(list: T, v: string) =>
  list.find((o) => o.value === v)?.label ?? '';

/**
 * Accepts 09XXXXXXXXX, +639XXXXXXXXX, 639XXXXXXXXX, +63 09XXXXXXXXX (international prefix plus the
 * trunk 0, which people often type) and 9XXXXXXXXX (spaces, dashes, dots, brackets allowed).
 * Returns +639XXXXXXXXX or null.
 */
export function normalisePhMobile(raw: string): string | null {
  const s = raw.trim();
  if (!/^\(?\+?[\d\s\-.()]+$/.test(s)) return null; // "(+63) 917..." too
  const digits = s.replace(/\D/g, '');
  let local: string | null = null;
  if (/^09\d{9}$/.test(digits)) local = digits.slice(1);
  else if (/^639\d{9}$/.test(digits)) local = digits.slice(2);
  else if (/^6309\d{9}$/.test(digits)) local = digits.slice(3); // "+63 0917 ..."
  else if (/^9\d{9}$/.test(digits)) local = digits; // typed after a "+63" prefix
  return local ? `+63${local}` : null;
}

/** "+639171234567" → "0917 123 4567" (how people write it here). */
export function formatPhMobile(e164: string): string {
  const local = `0${e164.slice(3)}`;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export const isTruthy = (v: string) => ['on', 'yes', 'true', '1'].includes(v.trim().toLowerCase());

/** YYYY-MM-DD for "today" in a time zone (defaults to Manila). */
export function todayIn(timeZone = 'Asia/Manila', now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * The earliest event date a lead may ask for: Manila today minus one day of grace, so a visitor just
 * behind Manila time isn't told "today" has passed. The form and /api/inquiry both use this, so they
 * agree on both edges (the five-year max is derived from it in validateField).
 */
export function inquiryMinDate(now = new Date()): string {
  return addDays(todayIn('Asia/Manila', now), -1);
}

function validDate(iso: string): boolean {
  if (!DATE_RE.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

/* --------------------------------------------------------------------------
   Validation (Rosie's voice, never blame-y)
   -------------------------------------------------------------------------- */
export const MESSAGES = {
  eventType: 'Pick the kind of event first, para alam ko how to prep.',
  eventOther: 'Keep it short and sweet, under 80 characters.',
  dateMissing: "I'll need a date to check, even a rough one!",
  dateInvalid: "That doesn't look like a date. Try picking it from the calendar?",
  datePast: "That date's already passed. Pick one from today on.",
  dateFar: "That's a long way off! Pick a date within the next five years.",
  roughMonth: "I'll need a date to check, even a rough one!",
  venue: 'That venue name is a bit long. Keep it under 120 characters.',
  guests: 'Pick one of the guest ranges.',
  startTime: "That time doesn't look right. Try something like 6:00 PM.",
  nameMissing: 'What should I call you?',
  nameLong: 'That name is a bit long for my cue cards. Under 100 characters, please.',
  mobileMissing: "I'll need your mobile number so I can reach you.",
  mobileInvalid: 'Hmm, that number looks off. Try 09XX XXX XXXX.',
  emailMissing: 'Pop in your email so I can send the details.',
  emailInvalid: 'That email looks off. Double-check for typos?',
  preferredContact: 'How should I get back to you? Pick one.',
  package: 'Pick a package, or "Not sure yet" is totally fine.',
  budget: 'Pick one of the budget ranges.',
  notes: `That's a lot of kwento! Keep it under ${NOTES_MAX.toLocaleString('en-PH')} characters and tell me the rest on the call.`,
  howFound: 'Pick one of the options.',
} as const;

export interface ValidateOptions {
  /** YYYY-MM-DD; dates before this are rejected */
  minDate: string;
}

/** Error message for one field given all current values, or null when it's fine. */
export function validateField(field: Field, v: InquiryValues, opts: ValidateOptions): string | null {
  const val = (v[field] ?? '').trim();
  const flexible = isTruthy(v.dateFlexible ?? '');
  switch (field) {
    case 'eventType':
      return oneOf(INQUIRY_EVENT_TYPES, val) ? null : MESSAGES.eventType;
    case 'eventOther':
      return val.length > MAX_LEN.eventOther! ? MESSAGES.eventOther : null;
    case 'eventDate': {
      if (!val) return flexible ? null : MESSAGES.dateMissing;
      if (!validDate(val)) return MESSAGES.dateInvalid;
      if (val < opts.minDate) return MESSAGES.datePast;
      if (val > addDays(opts.minDate, 365 * 5 + 2)) return MESSAGES.dateFar;
      return null;
    }
    case 'roughMonth':
      if (val.length > MAX_LEN.roughMonth!) return 'Keep it short, like "Feb or March 2027".';
      if (flexible && !val && !(v.eventDate ?? '').trim()) return MESSAGES.roughMonth;
      return null;
    case 'venue':
      return val.length > MAX_LEN.venue! ? MESSAGES.venue : null;
    case 'guests':
      return !val || oneOf(GUEST_RANGES, val) ? null : MESSAGES.guests;
    case 'startTime':
      return !val || TIME_RE.test(val) ? null : MESSAGES.startTime;
    case 'name':
      if (!val) return MESSAGES.nameMissing;
      return val.length > MAX_LEN.name! ? MESSAGES.nameLong : null;
    case 'mobile':
      if (!val) return MESSAGES.mobileMissing;
      return normalisePhMobile(val) ? null : MESSAGES.mobileInvalid;
    case 'email':
      if (!val) return MESSAGES.emailMissing;
      return val.length <= MAX_LEN.email! && EMAIL_RE.test(val) ? null : MESSAGES.emailInvalid;
    case 'preferredContact':
      return oneOf(CONTACT_METHODS, val) ? null : MESSAGES.preferredContact;
    case 'package':
      return !val || oneOf(PACKAGE_OPTIONS, val) ? null : MESSAGES.package;
    case 'budget':
      return !val || oneOf(BUDGET_RANGES, val) ? null : MESSAGES.budget;
    case 'notes':
      return (v.notes ?? '').replace(/\r\n?/g, '\n').length > NOTES_MAX ? MESSAGES.notes : null;
    case 'howFound':
      return !val || oneOf(HOW_FOUND, val) ? null : MESSAGES.howFound;
    case 'page':
      return null;
    default:
      return null;
  }
}

export function validateFields(fields: readonly Field[], v: InquiryValues, opts: ValidateOptions): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of fields) {
    const msg = validateField(f, v, opts);
    if (msg) errors[f] = msg;
  }
  return errors;
}

/** Coerce anything (JSON body, FormData entries) into trimmed, length-capped strings. */
export function toValues(input: Record<string, unknown>): InquiryValues {
  const out = {} as InquiryValues;
  for (const f of FIELDS) {
    const raw = input[f];
    let s = typeof raw === 'string' ? raw : typeof raw === 'boolean' ? (raw ? 'yes' : '') : typeof raw === 'number' ? String(raw) : '';
    // strip control characters except newlines/tabs in notes
    s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
    // Form-encoded submits send textarea line breaks as CRLF; count each as one character, like maxlength does.
    if (f === 'notes') s = s.replace(/\r\n?/g, '\n');
    out[f] = f === 'notes' ? s.trim().slice(0, NOTES_MAX + 1) : s.trim().slice(0, 400);
  }
  return out;
}

export function validateInquiry(input: Record<string, unknown>, opts: ValidateOptions) {
  const values = toValues(input);
  const errors = validateFields(FIELDS, values, opts);
  return { valid: Object.keys(errors).length === 0, values, errors };
}

/* --------------------------------------------------------------------------
   CRM payload (flat, GoHighLevel-friendly)
   -------------------------------------------------------------------------- */
export function splitName(full: string): { first: string; last: string } {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: parts[0] ?? '', last: '' };
  return { first: parts.slice(0, -1).join(' '), last: parts[parts.length - 1] };
}

export function toCrmPayload(
  v: InquiryValues,
  meta: { submittedAt: string; utm?: Partial<Record<(typeof UTM_KEYS)[number], string>> },
) {
  const { first, last } = splitName(v.name);
  const phone = normalisePhMobile(v.mobile) ?? v.mobile;
  const eventLabel = labelFor(INQUIRY_EVENT_TYPES, v.eventType);
  return {
    first_name: first,
    last_name: last,
    full_name: v.name,
    phone,
    email: v.email.toLowerCase(),
    event_type: v.eventType === 'other' && v.eventOther ? `Other: ${v.eventOther}` : eventLabel,
    event_type_key: v.eventType,
    event_date: v.eventDate,
    date_flexible: isTruthy(v.dateFlexible),
    rough_month: v.roughMonth,
    venue_city: v.venue,
    guests: labelFor(GUEST_RANGES, v.guests),
    start_time: v.startTime,
    preferred_contact: labelFor(CONTACT_METHODS, v.preferredContact),
    package_interest: labelFor(PACKAGE_OPTIONS, v.package),
    budget: labelFor(BUDGET_RANGES, v.budget),
    notes: v.notes,
    source: 'Website: Check my date',
    how_found: labelFor(HOW_FOUND, v.howFound),
    submitted_at: meta.submittedAt,
    page: v.page,
    tags: ['website-inquiry', v.eventType].filter(Boolean),
    ...Object.fromEntries(UTM_KEYS.map((k) => [k, meta.utm?.[k] ?? ''])),
  };
}
export type CrmPayload = ReturnType<typeof toCrmPayload>;
