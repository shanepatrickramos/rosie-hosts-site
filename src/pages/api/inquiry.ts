/**
 * POST /api/inquiry: the "Check my date" form lands here (a Vercel serverless function).
 * - JSON (the enhanced form) → JSON { ok } or 400 { ok: false, errors }
 * - form-encoded (no-JS fallback) → 303 to /book/thank-you, or a small "fix these" page
 * The lead is forwarded to GoHighLevel via GHL_WEBHOOK_URL. A lead is never lost on our side:
 * if the webhook is missing or down, the payload is logged and the visitor still sees success.
 */
import type { APIRoute } from 'astro';
import { HONEYPOT, UTM_KEYS, todayIn, toCrmPayload, validateInquiry, type FieldErrors } from '@/lib/inquiry';
import { site } from '@/lib/site';

export const prerender = false;

const MAX_BODY = 32 * 1024; // 32 KB is plenty for this form
const WEBHOOK_TIMEOUT_MS = 8000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const redirect = (to: string) => new Response(null, { status: 303, headers: { location: to, 'cache-control': 'no-store' } });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** No-JS only: a plain page listing what to fix. The browser's Back button keeps what they typed. */
function fixPage(errors: FieldErrors): Response {
  const items = [...new Set(Object.values(errors))].map((m) => `<li>${escapeHtml(m!)}</li>`).join('');
  const html = `<!doctype html><html lang="en-PH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Almost there · Rosie Hosts</title>
<style>body{font-family:system-ui,sans-serif;line-height:1.6;max-width:36rem;margin:0 auto;padding:48px 16px}h1{line-height:1.2}a{font-weight:700}li{margin-block:8px}</style></head>
<body><main><h1>Almost there. A couple of things to fix:</h1><ul>${items}</ul>
<p>Use your browser's Back button to fix them (everything you typed is still there), or <a href="/book">start the form again</a>.</p>
<p>Prefer to chat? <a href="${site.messenger}">Message me on Messenger</a>.</p></main></body></html>`;
  return new Response(html, { status: 400, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

function webhookUrl(): string | undefined {
  const fromProcess = typeof process !== 'undefined' ? process.env?.GHL_WEBHOOK_URL : undefined;
  const fromVite = import.meta.env.GHL_WEBHOOK_URL as string | undefined;
  const url = (fromProcess || fromVite || '').trim();
  return url || undefined;
}

async function forward(payload: unknown): Promise<void> {
  const url = webhookUrl();
  if (!url) {
    console.log('[inquiry] GHL_WEBHOOK_URL is not set, logging the lead instead:', JSON.stringify(payload));
    return;
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`webhook responded ${res.status}`);
  } catch (err) {
    // Never log the URL (it is a secret). Log the lead so it can be recovered from the function logs.
    // TODO(leads): add a fallback alert here (e.g. a transactional email to Rosie via Resend/Postmark)
    // so a webhook outage never means a missed inquiry.
    console.error('[inquiry] forwarding to the CRM failed:', err instanceof Error ? err.message : String(err));
    console.error('[inquiry] unsent lead:', JSON.stringify(payload));
  }
}

export const POST: APIRoute = async ({ request }) => {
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
      const form = await request.formData();
      body = {};
      for (const [k, v] of form.entries()) if (typeof v === 'string') body[k] = v;
    }
  } catch {
    return json({ ok: false, error: "I couldn't read that. Mind trying again?" }, 400);
  }

  // Honeypot: bots get a cheerful "success" and nothing is forwarded.
  const trap = body[HONEYPOT];
  if (typeof trap === 'string' && trap.trim() !== '') {
    return isJson ? json({ ok: true }) : redirect('/book/thank-you');
  }

  // One day of grace so a visitor just behind Manila time isn't told "today" has passed.
  const minDate = (() => {
    const d = new Date(`${todayIn('Asia/Manila')}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  })();

  const { valid, values, errors } = validateInquiry(body, { minDate });
  if (!valid) {
    return isJson ? json({ ok: false, errors, message: 'A couple of things to fix.' }, 400) : fixPage(errors);
  }

  const utm = Object.fromEntries(
    UTM_KEYS.map((k) => [k, typeof body[k] === 'string' ? (body[k] as string).trim().slice(0, 200) : '']),
  );
  const payload = toCrmPayload(values, { submittedAt: new Date().toISOString(), utm });
  await forward(payload);

  return isJson ? json({ ok: true }) : redirect('/book/thank-you');
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed.' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json; charset=utf-8' },
  });
