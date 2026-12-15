/**
 * POST /api/inquiry: the "Check my date" form lands here (a Vercel serverless function).
 * - JSON (the enhanced form) → JSON { ok } or 400 { ok: false, errors } or 502 { ok: false, error }
 * - form-encoded (no-JS fallback) → 303 to /book/thank-you/, or the branded /book/fix/ page rendered
 *   in place (400 "fix these" / 502 "message me instead")
 * The lead is forwarded to GoHighLevel via GHL_WEBHOOK_URL. If that fails, a backup email goes to
 * Rosie (Resend, see .env.example). The visitor is only told "it's in my inbox" when one of the two
 * actually landed; otherwise they get the Messenger fallback, so a lead is never silently lost.
 */
import type { APIRoute } from 'astro';
import { HONEYPOT, MESSAGES, UTM_KEYS, inquiryMinDate, toCrmPayload, validateInquiry, type FieldErrors } from '@/lib/inquiry';

export const prerender = false;

const MAX_BODY = 32 * 1024; // 32 KB is plenty for this form
const WEBHOOK_TIMEOUT_MS = 8000;
const THANK_YOU = '/book/thank-you/';
const FIX_PAGE = '/book/fix/';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const redirect = (to: string) => new Response(null, { status: 303, headers: { location: to, 'cache-control': 'no-store' } });

/**
 * No-JS only: the branded /book/fix/ page for these keys. Only MESSAGES keys (or field names)
 * travel in the query string, never message text. The browser's Back button keeps what they typed.
 */
function fixPath(errors: FieldErrors): string {
  const byText = new Map(Object.entries(MESSAGES).map(([k, v]) => [v as string, k]));
  const keys = [...new Set(Object.entries(errors).map(([field, msg]) => byText.get(msg ?? '') ?? field))];
  return `${FIX_PAGE}?e=${encodeURIComponent(keys.join(','))}`;
}

function env(name: string): string | undefined {
  const fromProcess = typeof process !== 'undefined' ? process.env?.[name] : undefined;
  const fromVite = (import.meta.env as Record<string, string | undefined>)[name];
  const value = (fromProcess || fromVite || '').trim();
  return value || undefined;
}

const isProduction = () => env('VERCEL_ENV') === 'production';

/** POST JSON with a timeout. true only on a 2xx. Never logs the URL or keys (they are secrets). */
async function postJson(url: string, body: unknown, headers: Record<string, string> = {}): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`responded ${res.status}`);
    return true;
  } catch (err) {
    console.error('[inquiry] request failed:', err instanceof Error ? err.message : String(err));
    return false;
  }
}

/** The CRM (GoHighLevel). */
async function toCrm(payload: unknown): Promise<boolean> {
  const url = env('GHL_WEBHOOK_URL');
  if (!url) return false;
  return postJson(url, payload);
}

/** Backup: email the raw lead to Rosie via Resend (RESEND_API_KEY, LEAD_ALERT_TO, LEAD_ALERT_FROM). */
async function toBackupEmail(payload: unknown, reason: string): Promise<boolean> {
  const key = env('RESEND_API_KEY');
  const to = env('LEAD_ALERT_TO');
  const from = env('LEAD_ALERT_FROM');
  if (!key || !to || !from) return false;
  return postJson(
    'https://api.resend.com/emails',
    {
      from,
      to: to.split(',').map((s) => s.trim()).filter(Boolean),
      subject: `New "Check my date" inquiry (CRM ${reason})`,
      text: `The CRM didn't take this lead (${reason}), so here it is. Add it to GoHighLevel by hand.\n\n${JSON.stringify(payload, null, 2)}`,
    },
    { authorization: `Bearer ${key}` },
  );
}

/**
 * Deliver the lead somewhere durable. true when the CRM or the backup email took it.
 * Locally (no VERCEL_ENV=production) a missing webhook just logs the lead and counts as delivered.
 */
async function deliver(payload: unknown): Promise<boolean> {
  const hasWebhook = Boolean(env('GHL_WEBHOOK_URL'));
  if (!hasWebhook && !isProduction()) {
    console.log('[inquiry] GHL_WEBHOOK_URL is not set (dev), logging the lead instead:', JSON.stringify(payload));
    return true;
  }
  if (hasWebhook && (await toCrm(payload))) return true;

  const reason = hasWebhook ? 'webhook failed' : 'webhook not configured';
  console.error(`[inquiry] CRM delivery failed (${reason}), trying the backup email`);
  if (await toBackupEmail(payload, reason)) return true;

  // Last resort: keep a copy in the function logs, and tell the visitor it didn't go through.
  console.error('[inquiry] LEAD NOT DELIVERED, unsent lead:', JSON.stringify(payload));
  return false;
}

export const POST: APIRoute = async ({ request, rewrite }) => {
  const type = (request.headers.get('content-type') ?? '').toLowerCase();
  const isJson = type.includes('application/json');
  const isForm = type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data');
  if (!isJson && !isForm) return json({ ok: false, error: 'Unsupported content type.' }, 415);

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return json({ ok: false, error: 'That message is too big.' }, 413);

  let body: Record<string, unknown>;
  try {
    if (isJson) {
      const text = await request.text();
      if (text.length > MAX_BODY) return json({ ok: false, error: 'That message is too big.' }, 413);
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      body = parsed as Record<string, unknown>;
    } else {
      // Read a clone: the no-JS path may rewrite() to /book/fix/, which needs the original body unread.
      const form = await request.clone().formData();
      body = {};
      for (const [k, v] of form.entries()) if (typeof v === 'string') body[k] = v;
    }
  } catch {
    return json({ ok: false, error: "I couldn't read that. Mind trying again?" }, 400);
  }

  // Honeypot: bots get a cheerful "success" and nothing is forwarded.
  const trap = body[HONEYPOT];
  if (typeof trap === 'string' && trap.trim() !== '') {
    // Logged (without contact details) so a real lead lost to autofill would still show up in the logs.
    console.warn('[inquiry] honeypot filled, dropping submission:', JSON.stringify({
      trapLength: trap.length,
      eventType: typeof body.eventType === 'string' ? body.eventType.slice(0, 20) : '',
      eventDate: typeof body.eventDate === 'string' ? body.eventDate.slice(0, 10) : '',
      hasName: typeof body.name === 'string' && body.name.trim() !== '',
      hasMobile: typeof body.mobile === 'string' && body.mobile.trim() !== '',
      json: isJson,
    }));
    return isJson ? json({ ok: true }) : redirect(THANK_YOU);
  }

  // Shared with the form: Manila today minus one day of grace.
  const minDate = inquiryMinDate();

  const { valid, values, errors } = validateInquiry(body, { minDate });
  if (!valid) {
    return isJson ? json({ ok: false, errors, message: 'A couple of things to fix.' }, 400) : rewrite(fixPath(errors));
  }

  const utm = Object.fromEntries(
    UTM_KEYS.map((k) => [k, typeof body[k] === 'string' ? (body[k] as string).trim().slice(0, 200) : '']),
  );
  const payload = toCrmPayload(values, { submittedAt: new Date().toISOString(), utm });
  const delivered = await deliver(payload);
  if (!delivered) {
    // The enhanced form shows its Messenger notice for any non-ok, non-400 response.
    return isJson ? json({ ok: false, error: 'crm_unavailable' }, 502) : rewrite(`${FIX_PAGE}?e=crm_unavailable`);
  }

  return isJson ? json({ ok: true }) : redirect(THANK_YOU);
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed.' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json; charset=utf-8' },
  });
