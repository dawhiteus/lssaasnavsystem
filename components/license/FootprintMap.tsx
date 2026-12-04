import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { Agreement, BUCKET, BUCKET_ORDER, Bucket, money, fmtDate, relDays, typeBadge } from './agreements';

// Map shapes load once per session from the same CDN the Workplace Manager map uses.
const SRC = {
  us: 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json',
  world: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
};
const cache: Record<string, Promise<any>> = {};
const load = (k: 'us' | 'world') => (cache[k] ??= fetch(SRC[k]).then(r => r.json()));

const W = 960;
// One frame for both views, so switching US / Global never resizes the card.
const H = { us: 560, world: 560 };
const RANK: Record<Bucket, number> = { now: 0, d90: 1, m6: 2, m12: 3, none: 4 };

interface Props { agreements: Agreement[]; view: 'us' | 'world'; onView: (v: 'us' | 'world') => void; onOpen?: (rec: any) => void }
// ─── Tooltip ─────────────────────────────────────────────────────────────────

/** The one thing to know about a location: its most urgent decision, else its rate, else that it rolls. */
function insight(list: Agreement[]): { text: string; tone: [string, string] } {
  const dated = list.filter(a => a.ndD != null).sort((a, b) => (a.ndD as number) - (b.ndD as number));
  const a = dated[0];
  const red: [string, string] = ['#fef2f2', '#b91c1c'], amber: [string, string] = ['#fffbeb', '#b45309'], blue: [string, string] = ['#e6f1f8', '#004d7d'], grey: [string, string] = ['#f3f4f6', '#475569'];
  if (a && (a.ndD as number) < 0) return { text: `Renewal decision overdue · notice date passed ${relDays(a.ndD as number)}`, tone: red };
  if (a && (a.ndD as number) <= 30) return { text: `Renewal decision due ${relDays(a.ndD as number)}`, tone: red };
  if (a && (a.ndD as number) <= 90) return { text: `Renewal decision due ${relDays(a.ndD as number)}`, tone: amber };
  const high = list.filter(x => (x.rvm ?? 0) >= 10).sort((x, y) => (y.rvm as number) - (x.rvm as number))[0];
  if (high) return { text: `Paying ${high.rvm}% above market`, tone: amber };
  if (a) return { text: `Next decision ${fmtDate(a.noticeDate as string)}`, tone: blue };
  return { text: 'Rolling agreements · no decision date', tone: grey };
}

/** Most urgent agreement at a location: soonest notice date, then the costliest. */
const mostUrgent = (list: Agreement[]) => list.slice().sort((a, b) => (a.ndD ?? 1e9) - (b.ndD ?? 1e9) || b.cost - a.cost)[0];

interface TipProps {
  city: string; list: Agreement[]; x: number; y: number;
  onOpen?: (rec: any) => void; onEnter: () => void; onLeave: () => void;
}

/** The location card. The pointer can move into it: it stays open while hovered or focused, and its rows open their license. */
function Tip({ city, list, x, y, onOpen, onEnter, onLeave }: TipProps) {
  const total = list.reduce((s, a) => s + a.cost, 0);
  const seats = list.reduce((s, a) => s + (a.seats ?? 0), 0);
  const ins = insight(list);
  const high = list.filter(a => (a.rvm ?? 0) >= 10).sort((a, b) => (b.rvm as number) - (a.rvm as number))[0];
  const rows = list.slice().sort((a, b) => b.cost - a.cost);
  const right = x > 0.6, below = y < 0.32;
  return (
    <div role="dialog" aria-label={`${city} agreements`}
      onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) onLeave(); }}
      style={{
      position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, zIndex: 5, width: 330,
      transform: `translate(${right ? 'calc(-100% - 16px)' : '16px'}, ${below ? '8px' : 'calc(-100% - 8px)'})`,
      background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,34,56,0.14)', padding: '12px 14px', fontSize: 12, color: '#374151',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#002238' }}>{rows[0].place}</span>
        <span style={{ fontWeight: 700, color: '#002238', whiteSpace: 'nowrap' }}>{money(total)}<span style={{ fontWeight: 400, color: '#6b7280' }}>/mo</span></span>
      </div>
      <div style={{ color: '#6b7280', marginTop: 1 }}>{list.length} agreement{list.length > 1 ? 's' : ''}{seats ? ` · ${seats} seats` : ''}</div>
      <div style={{ marginTop: 8, padding: '5px 8px', borderRadius: 8, background: ins.tone[0], color: ins.tone[1], fontWeight: 600 }}>{ins.text}</div>
      {high && !ins.text.includes('market') && (
        <div style={{ marginTop: 4, padding: '5px 8px', borderRadius: 8, background: '#fffbeb', color: '#b45309', fontWeight: 600 }}>Paying {high.rvm}% above market</div>
      )}
      <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {rows.slice(0, 3).map(a => (
          <li key={a.id}>
            <button type="button" onClick={() => onOpen?.(a.rec)} className="ls-tip-row" title={`Open ${a.id}`}
              style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0 8px', width: 'calc(100% + 12px)', margin: '0 -6px', padding: '4px 6px', border: 0, borderRadius: 8, background: 'transparent', textAlign: 'left', font: 'inherit', fontSize: 12, cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, color: '#002238', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.operator}</span>
            <span style={{ fontWeight: 600, color: '#002238' }}>{money(a.cost)}</span>
            <span style={{ color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{typeBadge(a.type).label}{a.rvm != null ? ` · ${a.rvm > 0 ? '+' : ''}${a.rvm}% vs market` : ''}</span>
            <span style={{ color: '#6b7280', textAlign: 'right', whiteSpace: 'nowrap' }}>{a.noticeDate ? `Notice ${fmtDate(a.noticeDate)}` : 'Rolling'}</span>
            </button>
          </li>
        ))}
        {rows.length > 3 && <li style={{ color: '#6b7280', padding: '0 0 0 0' }}>+{rows.length - 3} more in the table below</li>}
      </ul>
      <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f3f4f6' }}>
        <button type="button" onClick={() => onOpen?.(mostUrgent(list).rec)}
          style={{ border: 0, background: 'none', padding: 0, color: '#005b94', fontWeight: 600, fontSize: 12, font: 'inherit', cursor: 'pointer' }}>
          Open {list.length > 1 ? 'the most urgent license' : 'the license'} →
        </button>
      </div>
    </div>
  );
}


export function FootprintMap({ agreements, view, onView, onOpen }: Props) {
  const [topo, setTopo] = useState<{ us?: any; world?: any }>({});
  const [active, setActive] = useState<string | null>(null);
  const closeTimer = useRef<number>();
  const show = (city: string) => { window.clearTimeout(closeTimer.current); setActive(city); };
  const hideSoon = () => { window.clearTimeout(closeTimer.current); closeTimer.current = window.setTimeout(() => setActive(null), 250); };
  useEffect(() => { setActive(null); }, [view]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (!active) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [active]);
  useEffect(() => {
    let live = true;
    load(view).then(t => live && setTopo(p => ({ ...p, [view]: t }))).catch(() => {});
    return () => { live = false; };
  }, [view]);

  const t = topo[view];
  const h = H[view];
  const geo = useMemo(() => {
    if (!t) return null;
    if (view === 'us') {
      const states = topojson.feature(t, t.objects.states) as any;
      const projection = d3.geoAlbersUsa().fitExtent([[16, 16], [W - 16, h - 16]], states);
      const path = d3.geoPath(projection);
      return {
        projection,
        land: states.features.map((f: any) => path(f)).filter(Boolean) as string[],
        borders: path(topojson.mesh(t, t.objects.states, (a: any, b: any) => a !== b)) || '',
      };
    }
    const countries = topojson.feature(t, t.objects.countries) as any;
    const keep = { type: 'FeatureCollection', features: countries.features.filter((f: any) => f.id !== '010') };
    const projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, h - 8]], keep as any);
    const path = d3.geoPath(projection);
    return {
      projection,
      land: keep.features.map((f: any) => path(f)).filter(Boolean) as string[],
      borders: path(topojson.mesh(t, t.objects.countries, (a: any, b: any) => a !== b)) || '',
    };
  }, [t, view, h]);

  // One marker per city: summed cost, most urgent notice date.
  const markers = useMemo(() => {
    if (!geo) return [];
    const by = new Map<string, { city: string; cost: number; bucket: Bucket; n: number; xy: [number, number]; list: Agreement[] }>();
    agreements.forEach(a => {
      if (!a.coords || (view === 'us' && a.intl)) return;
      const xy = geo.projection(a.coords) as [number, number] | null;
      if (!xy) return;
      const m = by.get(a.city);
      if (m) { m.cost += a.cost; m.n += 1; m.list.push(a); if (RANK[a.bucket] < RANK[m.bucket]) m.bucket = a.bucket; }
      else by.set(a.city, { city: a.city, cost: a.cost, bucket: a.bucket, n: 1, xy, list: [a] });
    });
    return Array.from(by.values()).sort((a, b) => b.cost - a.cost || RANK[b.bucket] - RANK[a.bucket]);
  }, [agreements, geo, view]);

  const scale = view === 'us' ? 0.032 : 0.024;
  const fs = view === 'us' ? 14 : 13;
  const intlCount = agreements.filter(a => a.intl).length;
  const usCount = agreements.length - intlCount;

  // Labels largest-first; a label that would collide with a placed label or marker is left off.
  // On the global view US cities are summarised by one chip instead.
  const labels = useMemo(() => {
    const boxes: [number, number, number, number][] = markers.map(m => { const r = Math.max(5, 4 + Math.sqrt(m.cost) * scale); return [m.xy[0] - r, m.xy[1] - r, m.xy[0] + r, m.xy[1] + r]; });
    const hit = (b: [number, number, number, number]) => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const out: { city: string; x: number; y: number }[] = [];
    markers.forEach(m => {
      if (view === 'world' && agreements.some(a => a.city === m.city && !a.intl)) return;
      const r = Math.max(5, 4 + Math.sqrt(m.cost) * scale);
      const w = m.city.length * fs * 0.6;
      const x = m.xy[0] + r + 5, y = m.xy[1] + fs * 0.3;
      const box: [number, number, number, number] = [x, y - fs, x + w, y + 3];
      if (hit(box) || x + w > W) return;
      boxes.push(box);
      out.push({ city: m.city, x, y });
    });
    return out;
  }, [markers, view, scale, fs, agreements]);
  const usAnchor = view === 'world' && geo ? geo.projection([-96, 39]) as [number, number] | null : null;

  return (
    <div style={{ position: 'relative', background: '#f6f8fa', borderRadius: 12, padding: '16px 24px 14px' }}>
      <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={view === 'us' ? 'United States footprint' : 'Global footprint'} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {geo ? (
          <>
            {geo.land.map((d, i) => <path key={i} d={d} fill="#dfe5ec" />)}
            <path d={geo.borders} fill="none" stroke="#f6f8fa" strokeWidth={view === 'us' ? 1.2 : 0.6} />
          </>
        ) : (
          <rect x={0} y={0} width={W} height={h} fill="#eef1f5" rx={12} />
        )}
        {markers.slice().reverse().map(m => {
          const r = Math.max(5, 4 + Math.sqrt(m.cost) * scale);
          const on = active === m.city;
          // Click opens the most urgent agreement here: soonest notice date first, then the costliest.
          const target = mostUrgent(m.list);
          return (
            <g key={m.city} tabIndex={0} role="button"
              aria-label={`${m.city}: ${money(m.cost)} per month, ${m.n} agreement${m.n > 1 ? 's' : ''}. ${insight(m.list).text}. Open license.`}
              onMouseEnter={() => show(m.city)} onMouseLeave={hideSoon}
              onFocus={() => show(m.city)} onBlur={hideSoon}
              onClick={() => onOpen?.(target.rec)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(target.rec); } }}
              style={{ cursor: onOpen ? 'pointer' : 'default', outline: 'none' }}>
              <circle cx={m.xy[0]} cy={m.xy[1]} r={Math.max(r, 12)} fill="transparent" />
              {on && <circle cx={m.xy[0]} cy={m.xy[1]} r={r + 6} fill={BUCKET[m.bucket].dot} fillOpacity={0.18} />}
              <circle cx={m.xy[0]} cy={m.xy[1]} r={r} fill={BUCKET[m.bucket].dot}
                fillOpacity={active && !on ? 0.45 : 0.92} stroke={on ? '#002238' : '#ffffff'} strokeWidth={on ? 2.5 : 2}
                style={{ transition: 'fill-opacity 120ms' }} />
            </g>
          );
        })}
        {labels.map(l => (
          <text key={l.city} x={l.x} y={l.y} fontSize={fs} fontWeight={700} fill="#00304f"
            stroke="#f6f8fa" strokeWidth={4} paintOrder="stroke" style={{ fontFamily: 'Inter, sans-serif', pointerEvents: 'none' }}>{l.city}</text>
        ))}
      </svg>

      {(() => {
        const m = markers.find(x => x.city === active);
        return m ? <Tip city={m.city} list={m.list} x={m.xy[0] / W} y={m.xy[1] / h} onOpen={onOpen} onEnter={() => show(m.city)} onLeave={hideSoon} /> : null;
      })()}

      {usAnchor && usCount > 0 && (
        <button type="button" onClick={() => onView('us')}
          style={{ position: 'absolute', left: `${usAnchor[0] / W * 100}%`, top: `${usAnchor[1] / h * 100}%`, transform: 'translate(-50%, -150%)', height: 24, padding: '0 10px', borderRadius: 9999, border: '1px solid #cce3f1', background: '#fff', color: '#005b94', fontSize: 11, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', fontFamily: 'inherit' }}>
          {usCount} US agreements →
        </button>
      )}
      </div>
      {view === 'us' && intlCount > 0 && (
        <button type="button" onClick={() => onView('world')}
          style={{ position: 'absolute', top: 14, right: 14, height: 28, padding: '0 12px', borderRadius: 9999, border: '1px solid #e5e7eb', background: '#fff', color: '#005b94', fontSize: 12, fontWeight: 600, cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', fontFamily: 'inherit' }}>
          + {intlCount} international agreement{intlCount > 1 ? 's' : ''} →
        </button>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 16px', marginTop: 10, fontSize: 11, color: '#374151' }}>
        <span style={{ fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: '#6b7280', fontSize: 10 }}>Notice date</span>
        {BUCKET_ORDER.map(k => (
          <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: BUCKET[k].dot, display: 'inline-block' }} />{BUCKET[k].label}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', color: '#6b7280' }}>Circle size = monthly cost</span>
      </div>
    </div>
  );
}
