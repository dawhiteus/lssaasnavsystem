import React, { useMemo, useState } from 'react';
import { DollarSign, CalendarClock, Users, ArrowUp, ArrowUpDown, Download } from 'lucide-react';
import { FootprintMap } from './FootprintMap';
import {
  Agreement, BUCKET, GROUP_COLOR, Group, money, typeBadge, urgencyColor, fmtShort, downloadAgreementsCsv,
} from './agreements';

// License Tracker portfolio index: overview, footprint, dates to track, all agreements.
// Layout follows the License Admin Index design, with the review fixes applied.

const C = {
  heading: '#1f2937', text: '#374151', muted: '#6b7280', border: '#e5e7eb', hair: '#f3f4f6', page: '#f8f9fa',
  ls50: '#e6f1f8', ls100: '#cce3f1', ls500: '#005b94', ls600: '#004d7d', navy: '#00304f',
};
const card: React.CSSProperties = { background: '#fff', border: `1px solid ${C.border}`, borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)' };
const label: React.CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: C.muted };
const h3: React.CSSProperties = { margin: 0, fontSize: 18, lineHeight: 1.3, fontWeight: 600, color: C.heading };
const sub: React.CSSProperties = { margin: '2px 0 0', fontSize: 13, color: C.muted };

function SectionLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} style={{ margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: C.muted }}>{children}</h2>;
}
function Tile({ tint, children }: { tint: [string, string, string]; children: React.ReactNode }) {
  return <span style={{ width: 36, height: 36, borderRadius: 10, background: tint[0], border: `1px solid ${tint[1]}`, color: tint[2], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{children}</span>;
}
function Toggle<V extends string>({ value, options, onChange, aria }: { value: V; options: { v: V; l: string }[]; onChange: (v: V) => void; aria: string }) {
  return (
    <div role="group" aria-label={aria} style={{ display: 'inline-flex', background: C.hair, borderRadius: 12, padding: 3, gap: 2 }}>
      {options.map(o => {
        const on = o.v === value;
        return (
          <button key={o.v} type="button" aria-pressed={on} onClick={() => onChange(o.v)}
            style={{ height: 30, padding: '0 14px', borderRadius: 9, border: 0, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', fontWeight: on ? 600 : 500, background: on ? '#fff' : 'transparent', color: on ? C.ls600 : C.muted, boxShadow: on ? '0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.03)' : 'none' }}>
            {o.l}
          </button>
        );
      })}
    </div>
  );
}
function Row({ k, v, dot, vColor }: { k: React.ReactNode; v: React.ReactNode; dot?: string; vColor?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, fontSize: 12 }}>
      <span style={{ color: C.muted, display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
        {dot && <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot, flex: 'none' }} />}{k}
      </span>
      <span style={{ fontWeight: 600, color: vColor ?? C.text, whiteSpace: 'nowrap' }}>{v}</span>
    </div>
  );
}

// ─── Overview ────────────────────────────────────────────────────────────────
function Overview({ list, onDates }: { list: Agreement[]; onDates: () => void }) {
  const total = list.reduce((s, a) => s + a.cost, 0);
  const groups = (['Traditional Lease', 'Dedicated', 'Managed Space', 'Virtual Office'] as Group[])
    .map(g => { const xs = list.filter(a => a.group === g); return { g, n: xs.length, amt: xs.reduce((s, a) => s + a.cost, 0) }; })
    .filter(x => x.n > 0);
  const passed = list.filter(a => a.ndD != null && a.ndD < 0);
  const in30 = list.filter(a => a.ndD != null && a.ndD >= 0 && a.ndD <= 30);
  const in90 = list.filter(a => a.ndD != null && a.ndD > 30 && a.ndD <= 90);
  const due = passed.length + in30.length + in90.length;
  const next = list.filter(a => a.ndD != null && a.ndD >= 0).sort((a, b) => a.ndD! - b.ndD!)[0];
  const seated = list.filter(a => a.seats);
  const seats = seated.reduce((s, a) => s + (a.seats || 0), 0);
  const seatCost = seated.reduce((s, a) => s + a.cost, 0);
  const perSeat = seated.map(a => ({ a, v: a.cost / (a.seats || 1) })).sort((x, y) => x.v - y.v);
  const smallCard: React.CSSProperties = { ...card, flex: '1 1 240px', minWidth: 0, padding: '22px 24px', display: 'flex', flexDirection: 'column' };
  const rows: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${C.hair}`, paddingTop: 12, marginTop: 14 };

  return (
    <section aria-labelledby="ov-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionLabel id="ov-h">Portfolio overview</SectionLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'stretch' }}>
        {/* Cost */}
        <div style={{ ...card, flex: '2 1 460px', minWidth: 0, padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <Tile tint={['#f0fdf4', '#bbf7d0', '#15803d']}><DollarSign size={18} /></Tile>
              <div>
                <div style={label}>Total monthly cost</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: C.heading }}>{money(total)}</span>
                  <span style={{ fontSize: 14, color: C.muted }}>per month</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, textAlign: 'right' }}>
              <div><div style={{ fontSize: 16, fontWeight: 700, color: C.heading }}>${(total * 12 / 1e6).toFixed(2)}M</div><div style={{ fontSize: 12, color: C.muted }}>annualized</div></div>
              <div><div style={{ fontSize: 16, fontWeight: 700, color: C.heading }}>{money(total / Math.max(1, list.length))}</div><div style={{ fontSize: 12, color: C.muted }}>avg per agreement</div></div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', height: 12, borderRadius: 9999, overflow: 'hidden', gap: 3 }}>
              {groups.map(x => <span key={x.g} title={`${x.g} · ${money(x.amt)}`} style={{ flex: `${Math.max(x.amt / total * 100, 0.6)}`, background: GROUP_COLOR[x.g] }} />)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px 28px' }}>
              {groups.map(x => (
                <div key={x.g} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, marginTop: 5, flex: 'none', background: GROUP_COLOR[x.g] }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><span style={{ fontWeight: 600, color: C.heading }}>{x.g}</span><span style={{ fontWeight: 600, color: C.heading }}>{money(x.amt)}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, color: C.muted }}><span>{x.n} agreement{x.n > 1 ? 's' : ''}</span><span>{(x.amt / total * 100).toFixed(1)}%</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ fontSize: 11, color: C.muted, borderTop: `1px solid ${C.hair}`, paddingTop: 12, marginTop: 'auto' }}>All {list.length} agreements at current monthly rates · costs in USD</div>
        </div>

        {/* Decisions due */}
        <div style={smallCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Tile tint={due ? ['#fef2f2', '#fecaca', '#b91c1c'] : ['#e6f1f8', '#cce3f1', '#004d7d']}><CalendarClock size={18} /></Tile>
            <div style={label}>Decisions due</div>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.01em', color: due ? '#b91c1c' : C.heading, marginTop: 12 }}>{due}</div>
          <div style={{ fontSize: 12, color: C.muted }}>Notice dates passed or within 90 days</div>
          <div style={rows}>
            <Row k="Notice passed" v={passed.length} dot={BUCKET.now.dot} vColor={passed.length ? '#b91c1c' : undefined} />
            <Row k="Within 30 days" v={in30.length} dot={BUCKET.now.dot} />
            <Row k="31–90 days" v={in90.length} dot={BUCKET.d90.dot} />
            <Row k="Next notice date" v={next ? `${next.city} · ${fmtShort(new Date(next.noticeDate! + 'T00:00:00'))}` : '—'} />
          </div>
          <button type="button" onClick={onDates} style={{ alignSelf: 'flex-start', marginTop: 12, padding: 0, border: 0, background: 'none', color: C.ls500, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            View dates to track ↓
          </button>
        </div>

        {/* Cost per seat */}
        <div style={smallCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Tile tint={['#fffbeb', '#fde68a', '#b45309']}><Users size={18} /></Tile>
            <div style={label}>Cost per seat</div>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.01em', color: C.heading, marginTop: 12 }}>
            {money(seatCost / Math.max(1, seats))} <span style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>/ month</span>
          </div>
          <div style={{ fontSize: 12, color: C.muted }}>Across {seated.length} agreements with seat counts</div>
          <div style={rows}>
            <Row k="Seats" v={seats.toLocaleString('en-US')} />
            {perSeat[0] && <Row k={`Lowest · ${perSeat[0].a.city}`} v={money(perSeat[0].v)} />}
            {perSeat.length > 1 && <Row k={`Highest · ${perSeat[perSeat.length - 1].a.city}`} v={money(perSeat[perSeat.length - 1].v)} />}
            <Row k="No seat count" v={`${list.length - seated.length} agreement${list.length - seated.length === 1 ? '' : 's'}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footprint ───────────────────────────────────────────────────────────────
function Footprint({ list, onAll }: { list: Agreement[]; onAll: () => void }) {
  const [view, setView] = useState<'us' | 'world'>('us');
  const us = list.filter(a => !a.intl);
  const usCities = new Set(us.map(a => a.city)).size;
  const allCities = new Set(list.map(a => a.city)).size;
  const countries = new Set(list.map(a => (a.intl ? String(a.place.split(',')[1] || a.city).trim() : 'US'))).size;
  const ranked = list.slice().sort((a, b) => b.cost - a.cost).slice(0, 8);
  const top = ranked[0]?.cost || 1;
  return (
    <section aria-labelledby="fp-h" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionLabel id="fp-h">Footprint</SectionLabel>
      <div style={{ ...card, display: 'flex', flexWrap: 'wrap', overflow: 'hidden' }}>
        <div style={{ flex: '999 1 560px', minWidth: 0, padding: '22px 24px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <h3 style={h3}>{view === 'us' ? 'United States footprint' : 'Global footprint'}</h3>
              <p style={sub}>{view === 'us' ? `${us.length} agreements across ${usCities} locations` : `${list.length} agreements across ${allCities} locations in ${countries} countries`}</p>
            </div>
            <Toggle aria="Map view" value={view} onChange={setView} options={[{ v: 'us', l: 'United States' }, { v: 'world', l: 'Global' }]} />
          </div>
          <FootprintMap agreements={list} view={view} onView={setView} />
        </div>
        <aside aria-labelledby="rk-h" style={{ flex: '1 1 300px', maxWidth: '100%', borderLeft: `1px solid ${C.border}`, padding: '22px 24px 20px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
          <h3 id="rk-h" style={{ margin: 0, fontSize: 15, fontWeight: 600, color: C.heading }}>Locations by cost</h3>
          <p style={{ margin: '2px 0 12px', fontSize: 12, color: C.muted }}>All {list.length} agreements, US and international · USD per month</p>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
            {ranked.map((a, i) => (
              <li key={a.rec.id} style={{ display: 'grid', gridTemplateColumns: '22px 1fr auto', gap: '4px 10px', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${C.hair}` }}>
                <span style={{ fontSize: 12, color: C.muted }}>{i + 1}</span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600, color: C.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.place}</span>
                  <span style={{ display: 'block', fontSize: 11, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{typeBadge(a.type).label} · {a.operator}</span>
                </span>
                <span style={{ fontWeight: 600, color: C.heading, whiteSpace: 'nowrap' }}>{money(a.cost)}</span>
                <span />
                <span style={{ gridColumn: 'span 2', height: 4, background: C.hair, borderRadius: 9999, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', borderRadius: 9999, background: GROUP_COLOR[a.group], opacity: 0.8, width: `${a.cost / top * 100}%` }} />
                </span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={onAll} style={{ alignSelf: 'flex-start', marginTop: 14, padding: 0, border: 0, background: 'none', color: C.ls500, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>See all agreements ↓</button>
        </aside>
      </div>
    </section>
  );
}

// ─── Dates to track ──────────────────────────────────────────────────────────
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayDiff = (d: Date) => Math.round((d.getTime() - new Date(new Date().toDateString()).getTime()) / 86400000);

/** Rows shown before the list scrolls: the card keeps one height for every toggle. */
const ROW_H = 52, VISIBLE_ROWS = 8;

function DatesToTrack({ list, anchor }: { list: Agreement[]; anchor: React.RefObject<HTMLElement> }) {
  const [by, setBy] = useState<'notice' | 'end'>('notice');
  const [range, setRange] = useState<'6m' | 'all'>('6m');
  const key = by === 'end' ? 'teD' : 'ndD';

  const rows = useMemo(() => list.filter(a => {
    const v = a[key];
    if (range === 'all') return true;
    return v != null && v <= 182 && (by === 'end' ? v >= 0 : true);
  }).sort((a, b) => {
    const x = a[key], y = b[key];
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return x - y;
  }), [list, key, range, by]);

  // Axis: six weeks back, then six months ahead (or to the last term end).
  const s = -45;
  const lastEnd = Math.max(...list.map(a => a.teD ?? 0), 200);
  const e = range === '6m' ? 190 : lastEnd + 20;
  const span = e - s;
  const pos = (d: number) => Math.max(0, Math.min(100, (d - s) / span * 100));
  const months = useMemo(() => {
    const out: { l: string; d: number }[] = [];
    const now = new Date();
    const step = span > 900 ? 6 : span > 420 ? 3 : 1;
    for (let i = -2; i < 80; i++) {
      const m = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const d = dayDiff(m);
      if (d < s) continue; if (d > e) break;
      if (m.getMonth() % step) continue;
      out.push({ l: m.getMonth() === 0 || !out.length ? `${MON[m.getMonth()]} ’${String(m.getFullYear()).slice(2)}` : MON[m.getMonth()], d });
    }
    return out;
  }, [s, e, span]);
  const today = new Date();
  const tp = pos(0);
  const subText = range === '6m'
    ? (by === 'end' ? `${rows.length} agreements with a term end in the next 6 months` : `${rows.length} agreements with a notice date passed or due in the next 6 months`)
    : (by === 'end' ? `All ${list.length} agreements, by term end` : `All ${list.length} agreements, by notice date`);

  return (
    <section ref={anchor as any} aria-labelledby="ud-h" style={{ display: 'flex', flexDirection: 'column', gap: 12, scrollMarginTop: 16 }}>
      <SectionLabel id="ud-h">Upcoming dates</SectionLabel>
      <div style={{ ...card, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}><h3 style={h3}>Dates to track</h3><p style={{ ...sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={subText}>{subText}</p></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Toggle aria="Date to show" value={by} onChange={setBy} options={[{ v: 'notice', l: 'Notice date' }, { v: 'end', l: 'Term end' }]} />
            <Toggle aria="Date range" value={range} onChange={setRange} options={[{ v: '6m', l: 'Next 6 months' }, { v: 'all', l: 'All' }]} />
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 880, position: 'relative' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 176px', height: 36, alignItems: 'end', background: C.page, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
              <span style={{ ...label, padding: '0 0 10px 24px' }}>Location</span>
              <div style={{ position: 'relative', height: 36 }}>
                {months.map(m => <span key={m.d} style={{ position: 'absolute', bottom: 10, left: `${pos(m.d)}%`, fontSize: 11, whiteSpace: 'nowrap', color: C.muted, paddingLeft: 4 }}>{m.l}</span>)}
              </div>
              <span style={{ ...label, color: C.ls500, padding: '0 24px 10px 16px' }}>{by === 'end' ? 'Term end' : 'Notice date'}</span>
            </div>
            <div style={{ height: ROW_H * VISIBLE_ROWS, overflowY: 'auto', overscrollBehavior: 'contain' }}>
            <div style={{ position: 'relative', minHeight: '100%' }}>
              {rows.length === 0 && <div style={{ padding: 32, textAlign: 'center', color: C.muted }}>Nothing due in this window.</div>}
              {rows.map(a => {
                const b = BUCKET[a.bucket];
                const teIn = a.teD != null && a.teD <= e;
                const ndIn = a.ndD != null && a.ndD <= e;
                const endPos = a.teD != null ? pos(a.teD) : 100;
                const focusNotice = by === 'notice';
                const ds = focusNotice ? 13 : 10;
                const keyDate = by === 'end' ? a.termLabel : a.noticeLabel;
                return (
                  <div key={a.rec.id} className="hover:bg-gray-50" style={{ display: 'grid', gridTemplateColumns: '240px 1fr 176px', alignItems: 'center', height: ROW_H, borderBottom: `1px solid ${C.hair}` }}>
                    <div style={{ padding: '0 12px 0 24px', minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: C.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.place}</div>
                      <div style={{ fontSize: 12, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{typeBadge(a.type).label} · {a.operator}</div>
                    </div>
                    <div style={{ position: 'relative', height: '100%' }}>
                      {months.map(m => <span key={m.d} style={{ position: 'absolute', top: 0, bottom: 0, width: 1, background: C.hair, left: `${pos(m.d)}%` }} />)}
                      {/* Quiet track to term end; colour is kept for the notice marker. */}
                      <span style={{ position: 'absolute', top: 24, height: 4, borderRadius: 2, left: 0, width: `${endPos}%`, background: a.teD != null ? '#e5e7eb' : 'repeating-linear-gradient(90deg,#e5e7eb 0 8px,transparent 8px 12px)' }} />
                      {teIn && <span title={`Term end · ${a.termLabel}`} style={{ position: 'absolute', top: focusNotice ? 17 : 14, height: focusNotice ? 18 : 24, width: focusNotice ? 2 : 3, borderRadius: 1, background: focusNotice ? '#9ca3af' : C.navy, left: `calc(${endPos}% - 1px)` }} />}
                      {ndIn && <span title={`Notice date · ${a.noticeLabel}`} style={{ position: 'absolute', top: 26 - ds / 2, width: ds, height: ds, transform: 'rotate(45deg)', background: focusNotice ? b.dot : '#fff', border: focusNotice ? 0 : `2px solid ${b.dot}`, boxSizing: 'border-box', left: `calc(${pos(a.ndD!)}% - ${ds / 2}px)`, boxShadow: '0 0 0 2px #fff' }} />}
                      {(a.teD == null || a.teD > e) && <span aria-hidden="true" style={{ position: 'absolute', right: 4, top: 17, fontSize: 12, lineHeight: '18px', color: C.muted, background: '#fff', padding: '0 3px' }}>→</span>}
                    </div>
                    <div style={{ padding: '0 24px 0 16px', display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, color: C.heading, whiteSpace: 'nowrap' }}>{keyDate}</span>
                      {by === 'end'
                        ? <span style={{ fontSize: 12, color: urgencyColor(a.teD, 30) === '#374151' ? C.muted : urgencyColor(a.teD, 30) }}>{a.termSub}</span>
                        : <span style={{ alignSelf: 'flex-start', marginTop: 2, fontSize: 11, fontWeight: 600, lineHeight: '16px', padding: '0 8px', borderRadius: 9999, whiteSpace: 'nowrap', background: b.tint[0], border: `1px solid ${b.tint[1]}`, color: b.tint[2] }}>
                            {a.ndD == null ? (a.rolling ? 'Rolling agreement' : 'Add a notice period') : a.ndD < 0 ? `Passed ${-a.ndD} days ago` : a.noticeSub}
                          </span>}
                    </div>
                  </div>
                );
              })}
              {rows.length > 0 && (
                <span style={{ position: 'absolute', top: 0, bottom: 0, left: `calc(240px + (100% - 416px) * ${tp / 100})`, borderLeft: `1.5px dashed ${C.ls500}`, pointerEvents: 'none' }} />
              )}
            </div>
            </div>
            <div style={{ position: 'relative', height: 30 }}>
              {rows.length > 0 && (
                <span style={{ position: 'absolute', top: 6, left: `calc(240px + (100% - 416px) * ${tp / 100})`, transform: 'translateX(-50%)', fontSize: 11, fontWeight: 600, color: C.ls600, background: C.ls50, borderRadius: 9999, padding: '0 8px', whiteSpace: 'nowrap' }}>Today · {fmtShort(today)}</span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', fontSize: 12, color: C.muted, alignItems: 'center', padding: '14px 24px', borderTop: `1px solid ${C.border}`, background: '#fcfcfd' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 9, height: 9, background: BUCKET.now.dot, transform: 'rotate(45deg)', display: 'inline-block' }} />Notice date, coloured by urgency</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 3, height: 14, background: C.navy, display: 'inline-block', borderRadius: 1 }} />Term end</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 0, height: 14, borderLeft: `1.5px dashed ${C.ls500}`, display: 'inline-block' }} />Today</span>
          <span style={{ marginLeft: 'auto' }}>Notice date = term end minus notice period, unless the agreement states a date</span>
        </div>
      </div>
    </section>
  );
}

// ─── All agreements ──────────────────────────────────────────────────────────
type SortKey = 'place' | 'type' | 'seats' | 'cost' | 'rvm' | 'teD' | 'ndD';
const selectCss = (on: boolean): React.CSSProperties => ({
  height: 34, borderRadius: 10, border: `1px solid ${on ? C.ls500 : '#d1d5db'}`, background: on ? C.ls50 : '#fff', color: on ? C.ls600 : C.text,
  fontFamily: 'inherit', fontSize: 13, fontWeight: on ? 600 : 500, padding: '0 10px', cursor: 'pointer', outline: 'none',
});

function Agreements({ list, anchor, onOpen, renderActions, renderRate, renderCollection }: {
  list: Agreement[]; anchor: React.RefObject<HTMLElement>; onOpen: (rec: any) => void;
  renderActions: (rec: any) => React.ReactNode; renderRate: (a: Agreement) => React.ReactNode; renderCollection: (rec: any) => React.ReactNode;
}) {
  const [fType, setFType] = useState('all');
  const [fEnd, setFEnd] = useState('all');
  const [fOp, setFOp] = useState('all');
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: 'ndD', dir: 1 });
  const types = Array.from(new Set(list.map(a => a.type)));
  const ops = Array.from(new Set(list.map(a => a.operator))).sort((a, b) => a.localeCompare(b));
  const any = fType !== 'all' || fEnd !== 'all' || fOp !== 'all';
  const clear = () => { setFType('all'); setFEnd('all'); setFOp('all'); };

  const rows = list.filter(a => {
    if (fType !== 'all' && a.type !== fType) return false;
    if (fOp !== 'all' && a.operator !== fOp) return false;
    if (fEnd === '6m' && !(a.teD != null && a.teD >= 0 && a.teD <= 182)) return false;
    if (fEnd === '12m' && !(a.teD != null && a.teD >= 0 && a.teD <= 365)) return false;
    if (fEnd === 'later' && !(a.teD != null && a.teD > 365)) return false;
    if (fEnd === 'rolling' && a.teD != null) return false;
    return true;
  }).sort((x, y) => {
    const val = (a: Agreement): any => sort.k === 'type' ? typeBadge(a.type).label : sort.k === 'place' ? a.place : a[sort.k];
    const p = val(x), q = val(y);
    if (p == null && q == null) return 0; if (p == null) return 1; if (q == null) return -1;
    return (typeof p === 'string' ? p.localeCompare(q) : p - q) * sort.dir;
  });

  const H: { k: SortKey; l: string; align: 'left' | 'right' | 'center'; w?: number }[] = [
    { k: 'place', l: 'Agreement', align: 'left' },
    { k: 'type', l: 'Type', align: 'left', w: 176 },
    { k: 'seats', l: 'Seats', align: 'right', w: 70 },
    { k: 'cost', l: 'Cost / month', align: 'right', w: 120 },
    { k: 'rvm', l: 'Rate vs market', align: 'center', w: 116 },
    { k: 'teD', l: 'Term end', align: 'left', w: 140 },
    { k: 'ndD', l: 'Notice date', align: 'left', w: 140 },
  ];
  const cell: React.CSSProperties = { padding: '10px 12px', verticalAlign: 'middle' };

  return (
    <section ref={anchor as any} aria-labelledby="ag-h" style={{ display: 'flex', flexDirection: 'column', gap: 12, scrollMarginTop: 16 }}>
      <SectionLabel id="ag-h">All agreements</SectionLabel>
      <div style={{ ...card, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px 16px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <h3 style={h3}>License table</h3>
            <p style={sub}>{rows.length === list.length ? `All ${list.length} agreements` : `Showing ${rows.length} of ${list.length} agreements`} · sorted by {H.find(h => h.k === sort.k)!.l.toLowerCase()}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <select aria-label="Type" value={fType} onChange={e => setFType(e.target.value)} style={selectCss(fType !== 'all')}>
              <option value="all">All types</option>
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select aria-label="Term end" value={fEnd} onChange={e => setFEnd(e.target.value)} style={selectCss(fEnd !== 'all')}>
              <option value="all">All term ends</option>
              <option value="6m">Ending in 6 months</option>
              <option value="12m">Ending in 12 months</option>
              <option value="later">Ending after 12 months</option>
              <option value="rolling">Rolling</option>
            </select>
            <select aria-label="Operator" value={fOp} onChange={e => setFOp(e.target.value)} style={selectCss(fOp !== 'all')}>
              <option value="all">All operators</option>
              {ops.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            {any && <button type="button" onClick={clear} style={{ height: 34, padding: '0 8px', border: 0, background: 'transparent', color: C.ls500, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Clear filters</button>}
            <button type="button" onClick={() => downloadAgreementsCsv(rows, any ? 'license-table-filtered.csv' : 'license-table.csv')} disabled={rows.length === 0}
              title={any ? `Download the ${rows.length} agreements shown` : 'Download all agreements'} className="hover:bg-gray-50"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 12px', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff', color: C.text, fontSize: 13, fontWeight: 500, cursor: rows.length ? 'pointer' : 'not-allowed', opacity: rows.length ? 1 : 0.5, fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
              <Download size={15} />Download CSV
            </button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, tableLayout: 'fixed', minWidth: 1100 }}>
            <thead>
              <tr style={{ background: C.page, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
                {H.map((h, i) => {
                  const on = sort.k === h.k;
                  return (
                    <th key={h.k} scope="col" aria-sort={on ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                      onClick={() => setSort(on ? { k: h.k, dir: sort.dir === 1 ? -1 : 1 } : { k: h.k, dir: h.k === 'cost' ? -1 : 1 })}
                      style={{ ...label, width: h.w, textAlign: h.align, padding: `11px 12px 11px ${i === 0 ? 24 : 12}px`, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none', color: on ? C.ls500 : C.muted }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {h.l}{on ? <ArrowUp size={11} style={{ transform: sort.dir === -1 ? 'rotate(180deg)' : undefined }} /> : <ArrowUpDown size={11} color="#d1d5db" />}
                      </span>
                    </th>
                  );
                })}
                <th scope="col" style={{ ...label, width: 150, textAlign: 'left', padding: '11px 12px', whiteSpace: 'nowrap' }}>Collection</th>
                <th scope="col" style={{ width: 56 }}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(a => {
                const tb = typeBadge(a.type);
                const ndColor = urgencyColor(a.ndD);
                const teColor = urgencyColor(a.teD, 30);
                return (
                  <tr key={a.rec.id} className="hover:bg-gray-50" onClick={() => onOpen(a.rec)} style={{ borderBottom: `1px solid ${C.hair}`, cursor: 'pointer' }}>
                    <td style={{ ...cell, paddingLeft: 24 }}>
                      <div style={{ fontWeight: 600, color: C.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.place}</div>
                      <div style={{ fontSize: 12, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.operator} · {a.id}</div>
                    </td>
                    <td style={cell}>
                      <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 600, lineHeight: '16px', padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap', background: tb.tint[0], border: `1px solid ${tb.tint[1]}`, color: tb.tint[2] }}>{tb.label}</span>
                    </td>
                    <td style={{ ...cell, textAlign: 'right', color: a.seats ? C.text : '#9ca3af' }}>{a.seats ? a.seats.toLocaleString('en-US') : '—'}</td>
                    <td style={{ ...cell, textAlign: 'right', fontWeight: 600, color: C.heading, whiteSpace: 'nowrap' }}>{money(a.cost)}</td>
                    <td style={{ ...cell, textAlign: 'center' }} onClick={e => e.stopPropagation()}>{renderRate(a)}</td>
                    <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 500, color: teColor }}>{a.termLabel}</div>
                      <div style={{ fontSize: 12, color: C.muted }}>{a.termSub}</div>
                    </td>
                    <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: a.ndD != null && a.ndD <= 90 ? 600 : 500, color: ndColor }}>{a.noticeLabel}</div>
                      <div style={{ fontSize: 12, color: a.ndD != null && a.ndD <= 30 ? '#b91c1c' : C.muted }}>{a.noticeSub}</div>
                    </td>
                    <td style={cell} onClick={e => e.stopPropagation()}>{renderCollection(a.rec)}</td>
                    <td style={{ ...cell, paddingRight: 16, textAlign: 'right' }} onClick={e => e.stopPropagation()}>{renderActions(a.rec)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <div style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
              <span style={{ fontWeight: 600, color: C.heading }}>No agreements match these filters</span>
              <span style={{ fontSize: 12, color: C.muted }}>Try a different type, term end or operator.</span>
              <button type="button" onClick={clear} style={{ marginTop: 8, height: 30, padding: '0 12px', borderRadius: 12, border: '1px solid #d1d5db', background: '#fff', color: C.text, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>Clear filters</button>
            </div>
          )}
        </div>
        <div style={{ padding: '14px 24px', fontSize: 12, color: C.muted, borderTop: `1px solid ${C.border}`, background: '#fcfcfd' }}>
          Costs in USD per month · Red marks a notice date that has passed or falls within 30 days; amber, within 90 days
        </div>
      </div>
    </section>
  );
}

export function LicenseIndex({ agreements, onOpen, renderActions, renderRate, renderCollection }: {
  agreements: Agreement[]; onOpen: (rec: any) => void; renderActions: (rec: any) => React.ReactNode; renderRate: (a: Agreement) => React.ReactNode; renderCollection: (rec: any) => React.ReactNode;
}) {
  const datesRef = React.useRef<HTMLElement>(null);
  const tableRef = React.useRef<HTMLElement>(null);
  const go = (r: React.RefObject<HTMLElement>) => r.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, fontSize: 13, color: C.text, fontVariantNumeric: 'tabular-nums' }}>
      <Overview list={agreements} onDates={() => go(datesRef)} />
      <Footprint list={agreements} onAll={() => go(tableRef)} />
      <DatesToTrack list={agreements} anchor={datesRef} />
      <Agreements list={agreements} anchor={tableRef} onOpen={onOpen} renderActions={renderActions} renderRate={renderRate} renderCollection={renderCollection} />
    </div>
  );
}
