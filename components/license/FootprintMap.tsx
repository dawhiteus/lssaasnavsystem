import React, { useEffect, useMemo, useState } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { Agreement, BUCKET, BUCKET_ORDER, Bucket, money } from './agreements';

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

interface Props { agreements: Agreement[]; view: 'us' | 'world'; onView: (v: 'us' | 'world') => void }

export function FootprintMap({ agreements, view, onView }: Props) {
  const [topo, setTopo] = useState<{ us?: any; world?: any }>({});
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
    const by = new Map<string, { city: string; cost: number; bucket: Bucket; n: number; xy: [number, number] }>();
    agreements.forEach(a => {
      if (!a.coords || (view === 'us' && a.intl)) return;
      const xy = geo.projection(a.coords) as [number, number] | null;
      if (!xy) return;
      const m = by.get(a.city);
      if (m) { m.cost += a.cost; m.n += 1; if (RANK[a.bucket] < RANK[m.bucket]) m.bucket = a.bucket; }
      else by.set(a.city, { city: a.city, cost: a.cost, bucket: a.bucket, n: 1, xy });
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
          return (
            <g key={m.city}>
              <circle cx={m.xy[0]} cy={m.xy[1]} r={r} fill={BUCKET[m.bucket].dot} fillOpacity={0.92} stroke="#ffffff" strokeWidth={2}>
                <title>{`${m.city} · ${money(m.cost)} per month · ${m.n} agreement${m.n > 1 ? 's' : ''} · notice ${BUCKET[m.bucket].label.toLowerCase()}`}</title>
              </circle>
            </g>
          );
        })}
        {labels.map(l => (
          <text key={l.city} x={l.x} y={l.y} fontSize={fs} fontWeight={700} fill="#00304f"
            stroke="#f6f8fa" strokeWidth={4} paintOrder="stroke" style={{ fontFamily: 'Inter, sans-serif', pointerEvents: 'none' }}>{l.city}</text>
        ))}
      </svg>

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
