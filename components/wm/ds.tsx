import React from 'react';
import { ChevronDown } from 'lucide-react';

/* LiquidSpace Design System v4.0, as used in Workplace Strategist and the License Tracker redesign.
   Light page header, uppercase section eyebrows, radius-16 cards with a soft shadow, tinted badges,
   LS blue scale for data (no Tailwind default colours). Shared by the Workplace Manager pages. */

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
