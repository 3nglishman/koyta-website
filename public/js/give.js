// Loaded on every page: remembers the campaign (UTM) a visitor landed with (sessionStorage, this tab only)
// and adds it plus the project they came from to every give link. 
// Without JavaScript the build-time link (menu item only) still works. No personal data is used.
import { encode, parse } from '/js/giveref.mjs';

const KEY = 'koyta_utm';
const q = new URLSearchParams(location.search);
let utm = {};
try { utm = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { utm = {}; }
if (q.get('utm_source')) {
  utm = { utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign') };
  try { sessionStorage.setItem(KEY, JSON.stringify(utm)); } catch (e) { /* storage blocked: this page only */ }
}
const project = q.get('project') || '';
const campaign = q.get('campaign') || '';

for (const a of document.querySelectorAll('a[data-give-ref]')) {
  try {
    const url = new URL(a.href);
    const base = parse(a.getAttribute('data-give-ref')) || {};
    url.searchParams.set('client_reference_id', encode({ ...base, project_key: base.project_key || project, campaign_key: base.campaign_key || campaign, ...utm }));
    a.href = url.toString();
  } catch (e) { /* leave the build-time link as it is */ }
}
