import React from 'react';
import { Table2, Columns3, CalendarRange } from 'lucide-react';
import { T, FONT, NUM } from '../wm/ds';
import { STAGES, ACTIVE_REQUIRED, ACTIVE_REQUIRED_LABEL, type MvpRequirement } from '../data/mvpRequirements';
import { quickStatus } from '../data/assessmentAgent';

// Requirements Tracker views: attention filters, view tabs, the stage board and the dates timeline.
// Collection status follows the Assess Collection spec: Plenty = 5+ spaces meet every criterion, Few = 1-4, None = 0.

export const STAGE_COLOR: Record<string, string> = {
  Intake: '#1e3a5f', Evaluation: '#0369a1', Proposal: '#7c3aed', Contracting: '#2563eb', Execution: '#059669',
};
const STAGE_DESC: Record<string, string> = {
  Intake: 'Defining the need', Evaluation: 'Collection, shortlist and tours', Proposal: 'Comparing proposals',
  Contracting: 'Agreement and legal review', Execution: 'Signing and handoff',
};
export const STATUS_DOT: Record<string, string> = { Plenty: T.success, Few: T.warning, None: T.danger };

const DAY = 86400000;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const toTime = (iso: string) => new Date(iso + 'T00:00:00').getTime();
const isIso = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const short = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const rel = (d: number) => d === 0 ? 'Today' : d < 0 ? `${-d} day${d === -1 ? '' : 's'} ago` : d < 60 ? `in ${d} day${d === 1 ? '' : 's'}` : `in ${Math.round(d / 30.44)} months`;

export type Attention = 'nocoll' | 'thin' | 'changed' | 'missing';

/** Fields required for an Active requirement that aren't filled in (a budget of $0 counts as not stated). */
export function missingFields(r: MvpRequirement): string[] {
  return ACTIVE_REQUIRED.filter((k) => {
    if (k === 'company') return !r.company.trim();
    if (k === 'name') return !r.name.trim();
    if (k === 'budget') return !r.budget || r.budget <= 0;
    const v = String((r.details as any)[k] ?? '').trim();
    return k === 'termLength' ? !v || v === '0' : !v;
  }).map((k) => ACTIVE_REQUIRED_LABEL[k]);
}

const isOpen = (r: MvpRequirement) => r.status === 'Active' || r.status === 'Draft';

/** Which attention filters a requirement falls under. */
export function attentionOf(r: MvpRequirement): Set<Attention> {
  const out = new Set<Attention>();
  if (!isOpen(r)) return out;
  if (!r.collection) out.add('nocoll');
  else {
    const q = quickStatus(r);
    if (q && q.status !== 'Plenty') out.add('thin');
    if (q && q.changes.length) out.add('changed');
  }
  if (missingFields(r).length) out.add('missing');
  return out;
}

export const ATTENTION: { key: Attention; label: (n: number) => string; dot: string }[] = [
  { key: 'nocoll', label: () => 'without a collection', dot: '#94a3b8' },
  { key: 'thin', label: () => 'with fewer than 5 fits', dot: T.warning },
  { key: 'changed', label: () => 'changed since the collection was built', dot: '#d97706' },
  { key: 'missing', label: () => 'missing required details', dot: '#c2410c' },
];

// ─── Summary + attention filters ─────────────────────────────────────────────
export function TrackerSummary({ rows, flag, onFlag }: { rows: MvpRequirement[]; flag: Attention | null; onFlag: (f: Attention | null) => void }) {
  const active = rows.filter((r) => r.status === 'Active');
  const drafts = rows.filter((r) => r.status === 'Draft').length;
  const seats = active.reduce((s, r) => s + (parseInt(r.details.capacity, 10) || 0), 0);
  const cities = new Set(active.map((r) => (r.details.location || r.city).split(',')[0].trim().toLowerCase()).filter(Boolean)).size;
  const counts = ATTENTION.map((a) => ({ ...a, n: rows.filter((r) => attentionOf(r).has(a.key)).length })).filter((a) => a.n > 0);
  return (
    <section aria-label="Summary" style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: 16, boxShadow: T.shadowCard, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 32px' }}>
      <p style={{ flex: '1 1 340px', margin: 0, fontSize: 20, lineHeight: 1.35, fontWeight: 600, color: T.text, letterSpacing: '-0.01em', ...NUM }}>
        {active.length} active requirement{active.length === 1 ? '' : 's'} for <b style={{ fontWeight: 700 }}>{seats.toLocaleString('en-US')} seats</b> in {cities} cit{cities === 1 ? 'y' : 'ies'}.
        {drafts > 0 && <span style={{ color: T.muted, fontWeight: 500 }}> {drafts} draft{drafts === 1 ? '' : 's'} not yet submitted.</span>}
      </p>
      {counts.length > 0 && (
        <div role="group" aria-label="Show requirements that need attention" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {counts.map((a) => {
            const on = flag === a.key;
            return (
              <button key={a.key} type="button" aria-pressed={on} onClick={() => onFlag(on ? null : a.key)}
                style={{ height: 32, padding: '0 12px', borderRadius: 9999, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: FONT, color: on ? T.ls600 : T.text, background: on ? T.ls50 : '#fff', border: `1px solid ${on ? T.ls500 : T.borderStrong}`, ...NUM }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: a.dot }} /><b style={{ fontWeight: 700 }}>{a.n}</b>{a.label(a.n)}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─── View tabs ───────────────────────────────────────────────────────────────
export type TrackerView = 'table' | 'board' | 'timeline';
export function ViewTabs({ view, onView, counts, right }: { view: TrackerView; onView: (v: TrackerView) => void; counts: Record<TrackerView, number>; right?: React.ReactNode }) {
  const tabs: { v: TrackerView; l: string; Icon: typeof Table2 }[] = [
    { v: 'table', l: 'Table', Icon: Table2 }, { v: 'board', l: 'Board', Icon: Columns3 }, { v: 'timeline', l: 'Timeline', Icon: CalendarRange },
  ];
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, borderBottom: `1px solid ${T.border}` }}>
      <div role="tablist" aria-label="Requirement views" style={{ display: 'flex', gap: 4 }}>
        {tabs.map(({ v, l, Icon }) => {
          const on = view === v;
          return (
            <button key={v} type="button" role="tab" aria-selected={on} onClick={() => onView(v)}
              style={{ height: 44, padding: '0 14px', border: 0, background: 'transparent', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontFamily: FONT, fontWeight: on ? 600 : 500, color: on ? T.ls500 : T.muted, boxShadow: on ? `inset 0 -2px 0 ${T.ls500}` : 'none', marginBottom: -1 }}>
              <Icon size={15} />{l}
              <span style={{ fontSize: 11, fontWeight: 600, lineHeight: '18px', padding: '0 7px', borderRadius: 9999, background: on ? T.ls50 : T.hairline, color: on ? T.ls600 : T.muted, ...NUM }}>{counts[v]}</span>
            </button>
          );
        })}
      </div>
      {right && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', paddingBottom: 10 }}>{right}</div>}
    </div>
  );
}

// ─── Collection summary (shared by the table and the board) ──────────────────
export function CollectionLine({ r }: { r: MvpRequirement }) {
  if (!r.collection) return null;
  const q = quickStatus(r);
  if (!q) return null;
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: T.muted, marginTop: 4, whiteSpace: 'nowrap', ...NUM }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: q.text === 'Not assessed' ? '#9ca3af' : STATUS_DOT[q.status], flex: 'none' }} />{q.text}
    </span>
  );
}

// ─── Board ───────────────────────────────────────────────────────────────────
/** Table, Board and Timeline share this frame height, so switching views doesn't resize the page.
 *  Board and Timeline scroll inside it; the table fills it at the default page size. */
export const VIEW_FRAME_H = 640;

export function StageBoard({ rows, onOpen, onCreateCollection }: { rows: MvpRequirement[]; onOpen: (r: MvpRequirement) => void; onCreateCollection: (r: MvpRequirement) => void }) {
  return (
    <section aria-label="Board" style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: 16, boxShadow: T.shadowCard, overflow: 'hidden', height: VIEW_FRAME_H, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${STAGES.length}, minmax(216px, 1fr))`, minWidth: 1100, minHeight: '100%' }}>
          {STAGES.map((stage, i) => {
            const list = rows.filter((r) => r.stage === stage);
            return (
              <div key={stage} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 14px 18px', background: i % 2 ? '#f8fafc' : '#fbfcfd', borderTop: `3px solid ${STAGE_COLOR[stage]}`, borderLeft: i ? '1px solid #eef0f3' : undefined }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingBottom: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: STAGE_COLOR[stage] }} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{stage}</span>
                    <span style={{ fontSize: 12, color: T.muted, ...NUM }}>{list.length}</span>
                  </span>
                  <span style={{ fontSize: 12, color: T.muted }}>{STAGE_DESC[stage]}</span>
                </div>
                {list.length === 0 && <span style={{ fontSize: 12, color: T.disabled, padding: '12px 4px', border: `1px dashed ${T.border}`, borderRadius: 10, textAlign: 'center' }}>None</span>}
                {list.map((r) => <BoardCard key={r.id} r={r} onOpen={() => onOpen(r)} onCreateCollection={() => onCreateCollection(r)} />)}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', padding: '12px 24px', borderTop: `1px solid ${T.border}`, background: '#fcfcfd', fontSize: 12, color: T.muted, alignItems: 'center' }}>
        <span style={{ fontWeight: 600, color: T.text }}>Collection</span>
        {[['Plenty', '5+ spaces meet every criterion'], ['Few', '1 to 4'], ['None', '0']].map(([k, d]) => (
          <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_DOT[k] }} />{k} · {d}</span>
        ))}
        <span style={{ marginLeft: 'auto' }}>From the latest Collection Assessment · ticks = tasks done in the current stage</span>
      </div>
    </section>
  );
}

function BoardCard({ r, onOpen, onCreateCollection }: { r: MvpRequirement; onOpen: () => void; onCreateCollection: () => void }) {
  const draft = r.status === 'Draft';
  const seats = parseInt(r.details.capacity, 10);
  const q = r.collection ? quickStatus(r) : null;
  const missing = missingFields(r);
  const stageTasks = r.details.tasks.filter((t) => t.stage === r.stage);
  const done = stageTasks.filter((t) => t.status === 'Completed').length;
  const start = isIso(r.details.startDate) ? `start ${short(r.details.startDate)}` : 'no start date';
  const flag = (text: string, tone: 'amber' | 'orange' | 'slate') => {
    const c = tone === 'amber' ? ['#fffbeb', '#fde68a', '#b45309'] : tone === 'orange' ? ['#fff7ed', '#fed7aa', '#c2410c'] : ['#f8fafc', '#e2e8f0', '#475569'];
    return <span style={{ display: 'block', fontSize: 11, lineHeight: 1.4, fontWeight: 600, padding: '5px 8px', borderRadius: 8, background: c[0], border: `1px solid ${c[1]}`, color: c[2] }}>{text}</span>;
  };
  return (
    <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
      className="hover:shadow-md"
      style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 14px', borderRadius: 12, background: '#fff', cursor: 'pointer', textAlign: 'left', border: draft ? '1.5px dashed #94a3b8' : `1px solid ${T.border}`, transition: 'box-shadow 120ms ease', fontFamily: FONT }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{r.name}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: Number.isFinite(seats) ? T.text : T.disabled, whiteSpace: 'nowrap', ...NUM }}>{Number.isFinite(seats) ? `${seats} seats` : 'No headcount'}</span>
      </span>
      <span style={{ fontSize: 12, color: T.muted, marginTop: -4 }}>{[r.company, draft ? 'draft' : start].filter(Boolean).join(' · ')}</span>
      {q && (
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: T.text, ...NUM }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', flex: 'none', background: q.text === 'Not assessed' ? '#9ca3af' : STATUS_DOT[q.status] }} />{q.text}
          </span>
          <span style={{ fontSize: 11, color: T.muted, paddingLeft: 14, ...NUM }}>{r.collection!.shortlisted} shortlisted</span>
        </span>
      )}
      {q && q.changes.length > 0 && flag(`Requirement changed since built: ${q.changes.join('; ')}`, 'amber')}
      {missing.length > 0 && flag(`Missing: ${missing.join(', ')}`, 'orange')}
      {!r.collection && (
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <span style={{ fontSize: 12, color: T.muted }}>No collection yet</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); onCreateCollection(); }}
            style={{ height: 28, padding: '0 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, background: '#fff', color: T.ls500, border: `1px solid ${T.ls200}`, cursor: 'pointer', fontFamily: FONT, whiteSpace: 'nowrap' }}>
            Create Collection
          </button>
        </span>
      )}
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: `1px solid ${T.hairline}`, fontSize: 11, color: T.muted, ...NUM }}>
        <span style={{ display: 'flex', gap: 2 }} aria-hidden="true">
          {stageTasks.map((t) => <span key={t.id} style={{ width: 10, height: 4, borderRadius: 2, background: t.status === 'Completed' ? STAGE_COLOR[r.stage] : T.border }} />)}
        </span>
        {done} of {stageTasks.length} {r.stage} task{stageTasks.length === 1 ? '' : 's'} done
      </span>
    </div>
  );
}

// ─── Timeline ────────────────────────────────────────────────────────────────
function Toggle<V extends string>({ value, options, onChange, aria }: { value: V; options: { v: V; l: string }[]; onChange: (v: V) => void; aria: string }) {
  return (
    <div role="group" aria-label={aria} style={{ display: 'inline-flex', background: T.hairline, borderRadius: 12, padding: 3, gap: 2 }}>
      {options.map((o) => {
        const on = o.v === value;
        return (
          <button key={o.v} type="button" aria-pressed={on} onClick={() => onChange(o.v)}
            style={{ height: 30, padding: '0 14px', borderRadius: 9, border: 0, cursor: 'pointer', fontSize: 13, fontFamily: FONT, fontWeight: on ? 600 : 500, background: on ? '#fff' : 'transparent', color: on ? T.ls600 : T.muted, boxShadow: on ? '0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.03)' : 'none' }}>
            {o.l}
          </button>
        );
      })}
    </div>
  );
}

export function DatesTimeline({ rows, onOpen }: { rows: MvpRequirement[]; onOpen: (r: MvpRequirement) => void }) {
  const [kind, setKind] = React.useState<'close' | 'start'>('close');
  const [range, setRange] = React.useState<'90' | 'all'>('90');
  const now = today0();
  const isClose = kind === 'close';
  const items = rows.map((r) => {
    const iso = isClose ? r.details.closeDate : r.details.startDate;
    const d = isIso(iso) ? Math.round((toTime(iso) - now) / DAY) : null;
    const created = isIso(r.details.createdDate) ? Math.round((toTime(r.details.createdDate) - now) / DAY) : null;
    return { r, iso, d, created };
  });
  const missing = items.filter((x) => x.d == null).length;
  const shown = items
    .filter((x) => (range === 'all' ? true : x.d != null && x.d >= -30 && x.d <= 90))
    .sort((a, b) => (a.d == null ? 1 : b.d == null ? -1 : a.d - b.d));

  // Axis: from the earliest creation date (at most 4 months back) to the last date shown, padded to month edges.
  const dated = shown.filter((x) => x.d != null).map((x) => x.d as number);
  const starts = shown.map((x) => x.created).filter((c): c is number => c != null);
  const lo = Math.max(-120, Math.min(-30, ...starts));
  const hi = Math.max(range === '90' ? 95 : 60, ...(dated.length ? dated : [0])) + 10;
  const span = hi - lo;
  const X = (d: number) => Math.max(0, Math.min(100, ((d - lo) / span) * 100));
  const months: { l: string; x: number }[] = [];
  const first = new Date(now + lo * DAY); first.setDate(1); first.setMonth(first.getMonth() + 1);
  for (let m = new Date(first); m.getTime() <= now + hi * DAY; m.setMonth(m.getMonth() + 1)) {
    const d = Math.round((m.getTime() - now) / DAY);
    months.push({ l: m.getMonth() === 0 ? `Jan ’${String(m.getFullYear()).slice(2)}` : m.toLocaleDateString('en-US', { month: 'short' }), x: X(d) });
  }
  const NAME_W = 280, DATE_W = 170;
  const title = range === '90'
    ? `${dated.length} requirement${dated.length === 1 ? '' : 's'} with ${isClose ? 'an expected close' : 'a start date'} in the next 90 days`
    : `All ${rows.length} requirement${rows.length === 1 ? '' : 's'}, by ${isClose ? 'expected close' : 'start date'}`;
  const markColor = isClose ? T.purple : '#059669';

  return (
    <section aria-label="Timeline" style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: 16, boxShadow: T.shadowCard, overflow: 'hidden', fontFamily: FONT, height: VIEW_FRAME_H, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, lineHeight: 1.3, fontWeight: 600, color: T.heading }}>Dates to track</h3>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: T.muted, ...NUM }}>{title}{missing ? ` · ${missing} not set yet` : ''}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Toggle aria="Date to show" value={kind} onChange={setKind} options={[{ v: 'close', l: 'Expected close' }, { v: 'start', l: 'Start date' }]} />
          <Toggle aria="Date range" value={range} onChange={setRange} options={[{ v: '90', l: 'Next 90 days' }, { v: 'all', l: 'All' }]} />
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain' }}>
        <div style={{ minWidth: 960, paddingBottom: 30, position: 'relative' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `${NAME_W}px 1fr ${DATE_W}px`, height: 36, alignItems: 'end', background: T.page, position: 'sticky', top: 0, zIndex: 2, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}>
            <span style={{ padding: '0 0 10px 24px', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted }}>Requirement · stage</span>
            <div style={{ position: 'relative', height: 36 }}>
              {months.map((m) => <span key={m.l + m.x} style={{ position: 'absolute', bottom: 10, left: `${m.x}%`, paddingLeft: 6, fontSize: 11, color: T.muted, whiteSpace: 'nowrap' }}>{m.l}</span>)}
            </div>
            <span style={{ padding: '0 24px 10px 16px', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: T.ls500 }}>{isClose ? 'Expected close' : 'Start date'}</span>
          </div>
          {shown.length === 0 && <div style={{ padding: 32, textAlign: 'center', color: T.muted, fontSize: 13 }}>No {isClose ? 'expected close' : 'start'} dates in the next 90 days. Choose All to see every requirement.</div>}
          {shown.map(({ r, iso, d, created }) => {
            const stageTasks = r.details.tasks.filter((t) => t.stage === r.stage);
            const done = stageTasks.filter((t) => t.status === 'Completed').length;
            const c = created ?? lo;
            const end = d ?? 0;
            const past = d != null && d < 0;
            const closed = past && isClose && r.stage === 'Execution';
            return (
              <div key={r.id} onClick={() => onOpen(r)} className="hover:bg-gray-50" style={{ display: 'grid', gridTemplateColumns: `${NAME_W}px 1fr ${DATE_W}px`, alignItems: 'center', height: 56, borderBottom: `1px solid ${T.hairline}`, cursor: 'pointer' }}>
                <div style={{ padding: '0 16px 0 24px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 13, color: T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}{r.company ? <span style={{ fontWeight: 400, color: T.muted }}> · {r.company}</span> : null}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ display: 'flex', gap: 2 }} aria-hidden="true">
                      {STAGES.map((s, j) => { const k = STAGES.indexOf(r.stage as typeof STAGES[number]); return <span key={s} style={{ height: 6, borderRadius: 2, width: j === k ? 14 : 8, background: j <= k ? STAGE_COLOR[s] : T.border, opacity: j < k ? 0.4 : 1 }} />; })}
                    </span>
                    <span style={{ fontSize: 12, color: T.muted, whiteSpace: 'nowrap', ...NUM }}>{r.stage} · {done} of {stageTasks.length} task{stageTasks.length === 1 ? '' : 's'}</span>
                  </span>
                </div>
                <div style={{ position: 'relative', height: '100%' }}>
                  {months.map((m) => <span key={m.l + m.x} style={{ position: 'absolute', top: 0, bottom: 0, width: 1, background: T.hairline, left: `${m.x}%` }} />)}
                  <span style={{ position: 'absolute', top: 25, height: 6, borderRadius: 3, background: d != null ? '#dbeaf4' : T.hairline, left: `${X(c)}%`, width: `${Math.max(0, X(d != null ? Math.max(end, c) : 0) - X(c))}%` }} />
                  <span style={{ position: 'absolute', top: 23, width: 10, height: 10, borderRadius: '50%', background: '#fff', border: '2px solid #9ca3af', boxSizing: 'border-box', transform: 'translateX(-50%)', left: `${X(c)}%` }} />
                  {d != null && <span style={{ position: 'absolute', top: 22, width: 12, height: 12, transform: `translateX(-50%)${isClose ? ' rotate(45deg)' : ''}`, borderRadius: isClose ? 2 : 3, background: past ? '#9ca3af' : markColor, boxShadow: '0 0 0 2px #fff', left: `${X(end)}%` }} />}
                </div>
                <div style={{ padding: '0 24px 0 16px', display: 'flex', flexDirection: 'column', ...NUM }}>
                  <span style={{ fontWeight: 600, fontSize: 13, color: d != null ? T.text : '#b45309' }}>{d != null ? short(iso) : 'Not set'}</span>
                  <span style={{ fontSize: 12, color: d == null ? '#b45309' : past && isClose && !closed ? '#b91c1c' : T.muted }}>{d == null ? 'Add it in Overview' : closed ? `Closed ${rel(d)}` : past && isClose ? `Passed ${rel(d)}` : rel(d)}</span>
                </div>
              </div>
            );
          })}
          {shown.length > 0 && (
            <div style={{ position: 'absolute', top: 36, bottom: 0, width: 0, pointerEvents: 'none', left: `calc(${NAME_W}px + (100% - ${NAME_W + DATE_W}px) * ${X(0) / 100})` }}>
              <span style={{ position: 'absolute', top: 0, bottom: 26, borderLeft: `1.5px dashed ${T.ls500}` }} />
              <span style={{ position: 'absolute', bottom: 0, transform: 'translateX(-50%)', fontSize: 11, fontWeight: 600, color: T.ls600, background: T.ls50, borderRadius: 9999, padding: '0 8px', whiteSpace: 'nowrap' }}>Today · {new Date(now).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', padding: '12px 24px', borderTop: `1px solid ${T.border}`, background: '#fcfcfd', fontSize: 12, color: T.muted, alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', border: '2px solid #9ca3af', boxSizing: 'border-box' }} />Created</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 24, height: 6, borderRadius: 3, background: '#dbeaf4' }} />Time open</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, transform: isClose ? 'rotate(45deg)' : undefined, background: markColor, borderRadius: isClose ? 2 : 3 }} />{isClose ? 'Expected close' : 'Start date'}</span>
        <span style={{ marginLeft: 'auto' }}>Dates come from each requirement’s Commercial Terms</span>
      </div>
    </section>
  );
}
