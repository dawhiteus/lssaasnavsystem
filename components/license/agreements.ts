// Derived view of a License Tracker record for the portfolio index: notice date,
// urgency bucket, display labels and map position. Pure functions of the record and today.
import { isISODate, daysFromNow } from '../data/trackerLicenses';

export type Bucket = 'now' | 'd90' | 'm6' | 'm12' | 'none';

/** Notice-date urgency. Red = act now (passed or within 30 days), amber = within 90 days. */
export const BUCKET: Record<Bucket, { label: string; dot: string; tint: [string, string, string] }> = {
  now: { label: 'Passed or within 30 days', dot: '#dc3545', tint: ['#fef2f2', '#fecaca', '#b91c1c'] },
  d90: { label: '31–90 days', dot: '#ffa500', tint: ['#fffbeb', '#fde68a', '#b45309'] },
  m6: { label: '3–6 months', dot: '#005b94', tint: ['#e6f1f8', '#cce3f1', '#004d7d'] },
  m12: { label: '6+ months', dot: '#66abd5', tint: ['#f0f9ff', '#bae6fd', '#0369a1'] },
  none: { label: 'Rolling or not specified', dot: '#9ca3af', tint: ['#f8fafc', '#e2e8f0', '#475569'] },
};
export const BUCKET_ORDER: Bucket[] = ['now', 'd90', 'm6', 'm12', 'none'];

/** Cost groups used by the cost bar, the ranking and the type badges. */
export type Group = 'Traditional Lease' | 'Dedicated' | 'Managed Space' | 'Virtual Office';
export const GROUP_COLOR: Record<Group, string> = {
  'Traditional Lease': '#7c3aed',
  Dedicated: '#005b94',
  'Managed Space': '#66abd5',
  'Virtual Office': '#94a3b8',
};
export const groupOf = (type: string): Group =>
  type.startsWith('Dedicated') ? 'Dedicated' : (['Traditional Lease', 'Managed Space', 'Virtual Office'].includes(type) ? type as Group : 'Dedicated');

/** Short type label and badge tint [bg, border, text]. */
export const TYPE_BADGE: Record<string, { label: string; tint: [string, string, string] }> = {
  'Traditional Lease': { label: 'Traditional Lease', tint: ['#f5f3ff', '#ddd6fe', '#6d28d9'] },
  'Dedicated (LiquidSpace)': { label: 'Dedicated · LiquidSpace', tint: ['#e6f1f8', '#cce3f1', '#004d7d'] },
  'Dedicated (External License)': { label: 'Dedicated · External', tint: ['#ffffff', '#d1d5db', '#374151'] },
  'Managed Space': { label: 'Managed Space', tint: ['#f0f9ff', '#bae6fd', '#0369a1'] },
  'Virtual Office': { label: 'Virtual Office', tint: ['#f8fafc', '#e2e8f0', '#475569'] },
};
export const typeBadge = (type: string) => TYPE_BADGE[type] ?? { label: type, tint: ['#f8fafc', '#e2e8f0', '#475569'] as [string, string, string] };

const COORDS: Record<string, [number, number]> = {
  'New York': [-74.006, 40.713], Austin: [-97.743, 30.267], Sydney: [151.209, -33.869], London: [-0.128, 51.507],
  Seattle: [-122.332, 47.606], Boston: [-71.059, 42.36], Chicago: [-87.63, 41.878], 'Los Angeles': [-118.244, 34.052],
  'Washington': [-77.037, 38.907], Toronto: [-79.383, 43.653], Atlanta: [-84.388, 33.749], Miami: [-80.192, 25.762],
  'San Francisco': [-122.419, 37.775], Dallas: [-96.797, 32.777], Denver: [-104.99, 39.739], Bellevue: [-122.2, 47.61],
};
const US_STATES = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
export const fmtShort = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
export const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
const addDays = (iso: string, n: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export const relDays = (d: number) => {
  if (d === 0) return 'Today';
  if (d < 0) return `${-d} ${d === -1 ? 'day' : 'days'} ago`;
  if (d < 60) return `in ${d} ${d === 1 ? 'day' : 'days'}`;
  return `in ${Math.round(d / 30.44)} months`;
};
const remaining = (d: number) => (d < 0 ? 'Ended' : d <= 45 ? `Ends in ${d} days` : `${Math.round(d / 30.44)} mo remaining`);

export interface Agreement {
  rec: any;
  id: string;
  city: string;
  place: string;
  operator: string;
  type: string;
  group: Group;
  cost: number;
  seats: number | null;
  rvm: number | null;
  noticeDays: number | null;
  termEnd: string | null; // ISO
  teD: number | null;
  noticeDate: string | null; // ISO
  ndD: number | null;
  bucket: Bucket;
  rolling: boolean;
  intl: boolean;
  coords: [number, number] | null;
  termLabel: string;
  termSub: string;
  noticeLabel: string;
  noticeSub: string;
}

export function toAgreement(l: any): Agreement {
  const place = l.location || l.city || '—';
  const city = String(l.city || place.split(',')[0]).trim();
  const region = String(place.split(',')[1] || '').trim();
  const intl = !US_STATES.has(region);
  const noticeDays = parseInt(String(l.notificationPeriod || ''), 10);
  const nDays = Number.isFinite(noticeDays) ? noticeDays : null;
  const hasEnd = isISODate(l.endDate);
  const termEnd = hasEnd ? l.endDate : null;
  const teD = termEnd ? daysFromNow(termEnd) : null;
  const noticeDate = termEnd && nDays != null ? addDays(termEnd, -nDays) : null;
  const ndD = noticeDate ? daysFromNow(noticeDate) : null;
  const bucket: Bucket = ndD == null ? 'none' : ndD <= 30 ? 'now' : ndD <= 90 ? 'd90' : ndD <= 182 ? 'm6' : 'm12';
  const rvmN = parseFloat(String(l.marketRateComparison ?? '').replace('%', ''));
  const rolling = !hasEnd;
  return {
    rec: l,
    id: l.licenseId || `#${l.id}`,
    city, place,
    operator: l.operator || '—',
    type: l.type,
    group: groupOf(l.type),
    cost: Number(l.cost) || 0,
    seats: l.seats ? Number(l.seats) : null,
    rvm: Number.isFinite(rvmN) ? rvmN : null,
    noticeDays: nDays,
    termEnd, teD, noticeDate, ndD, bucket, rolling, intl,
    coords: COORDS[city] ?? null,
    termLabel: termEnd ? fmtDate(termEnd) : 'Rolling',
    termSub: teD != null ? remaining(teD) : 'Auto-renews',
    noticeLabel: noticeDate ? fmtDate(noticeDate) : '—',
    noticeSub: ndD != null ? relDays(ndD) : nDays != null ? `Rolling · ${nDays} days notice` : 'No notice period',
  };
}

/** Text colour for a date: red only when it needs action within 30 days (or has passed), amber to 90 days. */
export const urgencyColor = (d: number | null, amberTo = 90) =>
  d == null ? '#374151' : d <= 30 ? '#b91c1c' : d <= amberTo ? '#b45309' : '#374151';

/** Download agreements as a CSV file, in the order given. */
export function downloadAgreementsCsv(list: Agreement[], fileName = 'license-tracker.csv') {
  const cols = ['License ID', 'Location', 'Operator', 'Type', 'Seats', 'Cost per month (USD)', 'Rate vs market', 'Term end', 'Notice period', 'Notice date'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = list.map((a) => [a.id, a.place, a.operator, a.type, a.seats ?? '', a.cost, a.rec.marketRateComparison ?? '', a.termEnd ?? 'Rolling', a.rec.notificationPeriod ?? '', a.noticeDate ?? ''].map(esc).join(','));
  const url = URL.createObjectURL(new Blob([[cols.map(esc).join(','), ...lines].join('\n')], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url; link.download = fileName; link.click();
  URL.revokeObjectURL(url);
}
