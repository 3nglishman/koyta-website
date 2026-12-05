// Gift attribution reference "v1" (fixes PHASE2 s4, whose `k=v;` form Stripe would drop SILENTLY:
// client_reference_id accepts only [A-Za-z0-9_-], max 200 chars; invalid values are discarded,
// https://docs.stripe.com/payment-links/url-parameters).
// Format: v1__<menu_item_key>__<project_key>__<campaign_key>__<utm_source>__<utm_medium>__<utm_campaign>
// Each field: lowercase [a-z0-9-], max 30 chars, empty allowed. "__" never appears inside a field.
// Shared by the build (Node) and the browser (/js/give.js). The gift import parses it with parse().
export const FIELDS = ['menu_item_key', 'project_key', 'campaign_key', 'utm_source', 'utm_medium', 'utm_campaign'];

export function clean(v) {
  return String(v ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30)
    .replace(/-$/, '');
}

export function encode(ref) {
  const s = 'v1__' + FIELDS.map((f) => clean(ref[f])).join('__');
  return s.length <= 200 ? s : s.slice(0, 200);
}

export function parse(s) {
  if (typeof s !== 'string' || !s.startsWith('v1__')) return null;
  const parts = s.slice(4).split('__');
  if (parts.length !== FIELDS.length) return null;
  return Object.fromEntries(FIELDS.map((f, i) => [f, parts[i] || null]));
}

export function valid(s) {
  return typeof s === 'string' && s.length <= 200 && /^[A-Za-z0-9_-]+$/.test(s);
}
