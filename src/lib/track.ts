/**
 * The single analytics hook for the whole site.
 * TODO(analytics): forward to GA4 (`gtag('event', …)`) and Meta Pixel (`fbq('trackCustom', …)`)
 * once Rosie's IDs are available. Until then events land in `window.dataLayer` and the console (dev).
 */
export type TrackEvent =
  | 'cta_check_date'
  | 'inquiry_step'
  | 'inquiry_submit'
  | 'messenger_click'
  | 'reel_play';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: TrackEvent, data: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  (window.dataLayer ??= []).push({ event, ...data });
  if (import.meta.env.DEV) console.debug('[track]', event, data);
}
