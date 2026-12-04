// Tel Tech's on-demand activity, shared by the Workplace Manager dashboard and the Activity pages so their totals agree.
// The Activity pages' sample rows were written as of ANCHOR; they are moved forward in whole weeks to today,
// so weekdays still match and "this month" filters show this month.
import metros from './teltech-metros.json';

/** Reservations in each of the last 12 full months, oldest first. Sums to the metros' reservations (3,665). */
export const MONTHLY_RES = [240, 252, 265, 278, 290, 300, 312, 322, 335, 345, 356, 370];
/** Dedicated bookings among them (15 in all, as in the dashboard's spend-by-team table). */
export const MONTHLY_DEDICATED = [0, 0, 1, 1, 1, 1, 2, 1, 2, 2, 2, 2];
export const TOTAL_RES = (metros as { reservations: number }[]).reduce((s, m) => s + m.reservations, 0);
export const TOTAL_SPEND = (metros as { total_spend: number }[]).reduce((s, m) => s + m.total_spend, 0);
export const DEDICATED_SPEND = 175133;

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 'Mon YY' labels for the `n` months ending `endOffset` months from now (0 = this month). */
export function monthLabels(n: number, endOffset = 0) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + endOffset - (n - 1) + i, 1);
    return `${MON[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
  });
}

/** Reservations and spend by month: the last 12 full months, then this month so far. */
export function reservationsByMonth() {
  const perRes = (TOTAL_SPEND - DEDICATED_SPEND) / (TOTAL_RES - MONTHLY_DEDICATED.reduce((s, v) => s + v, 0));
  const perDed = DEDICATED_SPEND / MONTHLY_DEDICATED.reduce((s, v) => s + v, 0);
  const soFar = new Date().getDate() / 30;
  const res = [...MONTHLY_RES, Math.round(MONTHLY_RES[11] * soFar)];
  const ded = [...MONTHLY_DEDICATED, 0];
  const labels = monthLabels(13);
  return res.map((r, i) => {
    const onDemandRes = r - ded[i];
    return { month: labels[i], onDemandRes, dedicatedRes: ded[i], onDemandSpend: Math.round(onDemandRes * perRes), dedicatedSpend: Math.round(ded[i] * perDed) };
  });
}

// ─── Moving the sample rows to today ─────────────────────────────────────────

const ANCHOR = new Date(2026, 6, 10); // Jul 10, 2026
const SHIFT_DAYS = Math.round((new Date(new Date().toDateString()).getTime() - ANCHOR.getTime()) / 86400000 / 7) * 7;
const move = (y: number, m: number, d: number) => { const x = new Date(y, m, d); x.setDate(x.getDate() + SHIFT_DAYS); return x; };
const pad = (n: number) => String(n).padStart(2, '0');
const mi = (name: string) => { const k = name.slice(0, 3); return MON.indexOf(k); };

const RE = new RegExp(
  [
    String.raw`\b(\d{1,2})/(\d{1,2})/(\d{4})\b`,                                                       // 07/31/2026, 6/1/2026
    String.raw`\b(?:Sun|Mon|Tue|Wed|Thu|Fri|Fr|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})`, // Tue, Jun 23, 2026
    String.raw`\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})`,
  ].join('|'),
  'g',
);

/** Moves every date written in `s` forward to today's frame, keeping its format. */
export function shiftText(s: string): string {
  return s.replace(RE, (all, m1, d1, y1, m2, d2, y2, m3, d3, y3) => {
    if (m1) {
      const x = move(+y1, +m1 - 1, +d1);
      const two = m1.length === 2;
      return `${two ? pad(x.getMonth() + 1) : x.getMonth() + 1}/${two ? pad(x.getDate()) : x.getDate()}/${x.getFullYear()}`;
    }
    if (m2) {
      const x = move(+y2, mi(m2), +d2);
      const day = all.startsWith('Fr,') ? 'Fr' : DOW[x.getDay()];
      return `${day}, ${MON[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`;
    }
    const x = move(+y3, mi(m3), +d3);
    return `${m3.length > 3 ? MONTH[x.getMonth()] : MON[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`;
  });
}

/** shiftText over every string in a value. */
export function shiftDeep<T>(v: T): T {
  if (typeof v === 'string') return shiftText(v) as unknown as T;
  if (Array.isArray(v)) return v.map(shiftDeep) as unknown as T;
  if (v && typeof v === 'object' && !(v as any).$$typeof) {
    return Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, shiftDeep(x)])) as T;
  }
  return v;
}

/** 'MM/DD/YYYY' → 'Mon D, YYYY'. */
export const longDate = (mdY: string) => { const [m, d, y] = mdY.split('/').map(Number); return `${MON[m - 1]} ${d}, ${y}`; };

/** Header filter ranges: this month, last month, last quarter, last 12 months. */
export function dateRanges() {
  const now = new Date();
  const span = (off: number) => {
    const a = new Date(now.getFullYear(), now.getMonth() + off, 1), b = new Date(now.getFullYear(), now.getMonth() + off + 1, 0);
    return `${MONTH[a.getMonth()]} 1, ${a.getFullYear()} – ${MONTH[b.getMonth()]} ${b.getDate()}, ${b.getFullYear()}`;
  };
  const q = Math.floor(now.getMonth() / 3) - 1, qy = q < 0 ? now.getFullYear() - 1 : now.getFullYear(), qq = (q + 4) % 4;
  return [span(0), span(-1), `Q${qq + 1} ${qy} (${MON[qq * 3]}–${MON[qq * 3 + 2]})`, 'Last 12 months'];
}

/** The team filter on the Activity pages: the Workplace Manager teams. */
export const ACTIVITY_TEAMS = ['All Teams', 'Tel Tech Enterprise', 'Engineering', 'Finance & Risk', 'Legal & Compliance', 'People & Culture', 'Marketing', 'Sales', 'Product & Design'];
