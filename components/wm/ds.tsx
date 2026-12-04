import React from 'react';
import { ChevronDown } from 'lucide-react';

/* LiquidSpace Design System v4.0, as used in Workplace Strategist and the License Tracker redesign.
   Light page header, uppercase section eyebrows, radius-16 cards with a soft shadow, tinted badges,
   LS blue scale for data (no Tailwind default colours). Shared by the Workplace Manager pages.

   Icons: use one only when it is the control itself (search, row menu, close, chevrons, sort, pager, copy),
   when it is the data (star ratings, trend arrows), or on Add / Upload / Download buttons and → links.
   No icons beside text that already says the same thing: no tiles on summary cards, page headers, tabs or labels. */

export const T = {
  ls50: '#e6f1f8', ls100: '#cce3f1', ls200: '#99c7e3', ls300: '#66abd5', ls400: '#338fc7',
  ls500: '#005b94', ls600: '#004d7d', ls700: '#003f66', ls900: '#002238',
  purple: '#7c3aed', purple50: '#f5f3ff',
  success: '#28a745', warning: '#ffa500', danger: '#dc3545',
  page: '#f8f9fa', card: '#ffffff', hairline: '#f3f4f6', border: '#e5e7eb', borderStrong: '#d1d5db',
  heading: '#1f2937', text: '#374151', muted: '#6b7280', disabled: '#9ca3af',
  shadowCard: '0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)',
  tint: {
    blue: ['#e6f1f8', '#cce3f1', '#004d7d'], green: ['#f0fdf4', '#bbf7d0', '#15803d'], amber: ['#fffbeb', '#fde68a', '#b45309'],
    red: ['#fef2f2', '#fecaca', '#b91c1c'], slate: ['#f8fafc', '#e2e8f0', '#475569'], purple: ['#f5f3ff', '#ddd6fe', '#6d28d9'],
  },
} as const;

/** Categorical data palette: LS blues, one purple accent, then slate. */
export const DATA = [T.ls700, T.ls400, T.ls200, T.purple, '#94a3b8'];

export const FONT = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
export const NUM: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };

export function Card({ children, pad = 20, style }: { children: React.ReactNode; pad?: number | string; style?: React.CSSProperties }) {
  return <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, boxShadow: T.shadowCard, padding: pad, ...style }}>{children}</div>;
}

/** Uppercase section label that sits above a card or row of cards. */
export const Eyebrow = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) =>
  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: T.muted, marginBottom: 10, ...style }}>{children}</div>;

export function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <section><Eyebrow>{label}</Eyebrow>{children}</section>;
}

export const CardHead = ({ title, sub, right, style }: { title: string; sub?: React.ReactNode; right?: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 16, flexWrap: 'wrap', ...style }}>
    <div>
      <div style={{ fontSize: 16, fontWeight: 600, color: T.heading }}>{title}</div>
      {sub && <div style={{ fontSize: 13, color: T.muted, marginTop: 2 }}>{sub}</div>}
    </div>
    {right && <div style={{ flexShrink: 0 }}>{right}</div>}
  </div>
);

/** Small tinted icon tile, as on the License Tracker overview cards. */
export const IconTile = ({ tone = 'blue', children, size = 32 }: { tone?: keyof typeof T.tint; children: React.ReactNode; size?: number }) => {
  const [bg, bd, fg] = T.tint[tone];
  return <div style={{ width: size, height: size, borderRadius: 10, background: bg, border: `1px solid ${bd}`, color: fg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{children}</div>;
};

/** Tinted badge: 50 fill, 200 border, 700 text, 11 / 600. */
export function Badge({ tone = 'blue', children, style }: { tone?: keyof typeof T.tint; children: React.ReactNode; style?: React.CSSProperties }) {
  const [bg, bd, fg] = T.tint[tone];
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 600, background: bg, border: `1px solid ${bd}`, color: fg, borderRadius: 9999, padding: '1px 8px', whiteSpace: 'nowrap', ...NUM, ...style }}>{children}</span>;
}

export const btn = {
  primary: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 16px', borderRadius: 12, fontSize: 13, fontWeight: 600, background: T.ls500, color: '#fff', border: `1px solid ${T.ls500}`, cursor: 'pointer', fontFamily: FONT, whiteSpace: 'nowrap' } as React.CSSProperties,
  secondary: { display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px', borderRadius: 12, fontSize: 13, fontWeight: 500, background: '#fff', color: T.text, border: `1px solid ${T.borderStrong}`, cursor: 'pointer', fontFamily: FONT, whiteSpace: 'nowrap' } as React.CSSProperties,
  link: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, color: T.ls500, background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: FONT } as React.CSSProperties,
};

/** Header filter control for the light page header: label: value with a chevron. */
export function FilterButton({ label, value, icon, onClick }: { label?: string; value: string; icon?: React.ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={btn.secondary}>
      {icon}
      {label && <span style={{ color: T.muted }}>{label}:</span>}
      <span style={{ fontWeight: 600, color: T.text }}>{value}</span>
      <ChevronDown style={{ width: 14, height: 14, color: T.muted }} />
    </button>
  );
}

/** v4 table header cell + body cell styles. */
export const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted, whiteSpace: 'nowrap', background: T.page, borderBottom: `1px solid ${T.border}` };
export const td: React.CSSProperties = { padding: '12px', color: T.text, borderBottom: `1px solid ${T.hairline}`, ...NUM };

/** Thin progress bar (6px). */
export const Bar = ({ pct, color = T.ls500 }: { pct: number; color?: string }) => (
  <div style={{ height: 6, background: T.hairline, borderRadius: 9999, overflow: 'hidden' }}>
    <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: color, borderRadius: 9999 }} />
  </div>
);

export const axisTick = { fontSize: 11, fill: T.muted, fontFamily: FONT };
export const tooltipStyle: React.CSSProperties = { borderRadius: 12, border: `1px solid ${T.border}`, fontSize: 12, fontFamily: FONT, boxShadow: '0 8px 24px rgba(0,0,0,.08)' };

// ─── Shared list-page parts (Requirements, Tasks, License Admin) ──────────────

type Tone = keyof typeof T.tint;
const TONES: Record<string, Tone> = {
  active: 'green', completed: 'green', paid: 'green', executed: 'green', approved: 'green', 'on track': 'green',
  draft: 'slate', archived: 'slate', inactive: 'slate', cancelled: 'slate', unassigned: 'slate', 'month-to-month': 'slate',
  intake: 'blue', 'in progress': 'blue', future: 'blue', scheduled: 'blue', open: 'blue', upcoming: 'blue',
  evaluation: 'amber', pending: 'amber', due: 'amber', 'not started': 'amber', 'expiring soon': 'amber', 'renewal due': 'amber',
  proposal: 'purple', negotiation: 'purple', shortlist: 'purple', review: 'purple',
  overdue: 'red', expired: 'red', failed: 'red', 'at risk': 'red',
};
export const toneFor = (label: string): Tone => TONES[label.trim().toLowerCase()] ?? 'slate';

/** Status / stage badge: tinted, 12 / 600, tone picked from the label. */
export function StatusBadge({ label, tone }: { label: string; tone?: Tone }) {
  return <Badge tone={tone ?? toneFor(label)} style={{ fontSize: 12, padding: '2px 10px' }}>{label}</Badge>;
}

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`;

/** v4 native select for filter rows: 36 high, radius 10, 1px #d1d5db. */
export const selectStyle: React.CSSProperties = {
  appearance: 'none', WebkitAppearance: 'none', height: 36, padding: '0 32px 0 12px', borderRadius: 10,
  border: `1px solid ${T.borderStrong}`, background: `#fff ${CHEVRON} no-repeat right 10px center`, color: T.text,
  fontSize: 13, fontWeight: 500, fontFamily: FONT, cursor: 'pointer', outline: 'none',
};

export function SelectFilter({ value, onChange, allLabel, options }: { value: string; onChange: (v: string) => void; allLabel: string; options: string[] }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{ ...selectStyle, color: value ? T.heading : T.text, borderColor: value ? T.ls200 : T.borderStrong, background: `${value ? T.ls50 : '#fff'} ${CHEVRON} no-repeat right 10px center` }}>
      <option value="">{allLabel}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

/** Table footer: rows-per-page and range on the left, compact pager on the right. */
export function Pager({ pageSize, onPageSize, page, totalPages, onPage, start, count, total }: {
  pageSize: number; onPageSize: (n: number) => void; page: number; totalPages: number; onPage: (p: number) => void; start: number; count: number; total: number;
}) {
  const pb = (on: boolean, disabled = false): React.CSSProperties => ({ minWidth: 32, height: 32, padding: '0 10px', borderRadius: 8, border: on ? `1px solid ${T.ls500}` : `1px solid transparent`, background: on ? T.ls500 : 'transparent', color: on ? '#fff' : disabled ? T.disabled : T.text, fontSize: 13, fontWeight: on ? 600 : 500, fontFamily: FONT, cursor: disabled ? 'default' : 'pointer' });
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderTop: `1px solid ${T.border}`, fontSize: 13, color: T.muted, fontFamily: FONT, ...NUM }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span>Rows per page</span>
        <select value={pageSize} onChange={e => onPageSize(Number(e.target.value))} style={{ ...selectStyle, height: 32 }}>
          {[10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <span>{total === 0 ? '0' : `${start + 1}–${start + count}`} of {total}</span>
      </div>
      <div style={{ display: 'flex', gap: 2 }}>
        <button onClick={() => onPage(Math.max(1, page - 1))} disabled={page === 1} style={pb(false, page === 1)}>Previous</button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => <button key={p} onClick={() => onPage(p)} style={pb(p === page)}>{p}</button>)}
        <button onClick={() => onPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={pb(false, page === totalPages)}>Next</button>
      </div>
    </div>
  );
}

/** Label-first stat card with a tinted icon tile (as on the Dashboard). */
export function StatCard({ label, value, detail, icon, tone = 'blue', valueColor }: { label: string; value: React.ReactNode; detail?: React.ReactNode; icon?: React.ReactNode; tone?: Tone; valueColor?: string }) {
  return (
    <Card pad="20px 22px">
      {icon && <IconTile tone={tone}>{icon}</IconTile>}
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted, marginTop: icon ? 14 : 0 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: valueColor ?? T.heading, lineHeight: 1.15, margin: '4px 0 2px', letterSpacing: '-0.02em', ...NUM }}>{value}</div>
      {detail && <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.45 }}>{detail}</div>}
    </Card>
  );
}

/** Table header cell for sortable list tables. */
export const thList: React.CSSProperties = { ...th, padding: '10px 16px', cursor: 'pointer', userSelect: 'none' };
export const tdList: React.CSSProperties = { padding: '12px 16px', fontSize: 13, color: T.text, fontFamily: FONT, borderTop: `1px solid ${T.hairline}`, ...NUM };
