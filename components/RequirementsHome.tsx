import { PageHeader } from './PageHeader';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  TrendingUp,
  FileText,
  CircleDot,
  Zap,
  ChevronsUpDown,
  MoreHorizontal,
  ArrowUp,
  ArrowUpDown,
  Folder,
  MapPin,
  DollarSign,
  Users,
  ArrowRight,
  Bot,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { NewRequirementModal, type NewRequirementData } from './NewRequirementModal';
import { toast } from './ui/toast';
import { AGENT_NAME, AGENT_EMAIL, DEMO_LICENSES, missingDetailsMessage } from './data/intakeAgent';
import { capacityBand } from './data/collectionAgent';
import { realCollectionFor } from './data/collectionAgent';
import { CreateCollectionModal, type CollectionOutcome } from './CreateCollectionModal';
import { AssessCollectionModal } from './AssessCollectionModal';
import { quickStatus, addSpace, applyUpdate, ensureBasis, shortlistCount, assess as assessReq } from './data/assessmentAgent';
import { UpdateCollectionModal } from './UpdateCollectionModal';
import { AddSpaceModal } from './AddSpaceModal';
import { RequirementDetailsModal } from './RequirementDetailsModal';
import { useSearchParams } from 'react-router-dom';
import { readHubOrigin, formatVerdict, formatPurpose, formatUsd } from './hubOrigin';
import { useRequirements } from './data/requirementsStore';
import { ACTIVE_REQUIRED, type FieldProvenance, EMPTY_DETAILS, defaultTasks, defaultTeam, CURRENT_USER_EMAIL, type MvpRequirement } from './data/mvpRequirements';

const FONT = 'Inter, sans-serif';
const INK = '#0F2A3D';
const NAVY = '#0B4F7F';

type SortKey = 'name' | 'company' | 'status' | 'stage' | 'budget' | 'collection' | 'lastUpdated';

const COLUMNS: { key: SortKey; label: string; width: string }[] = [
  { key: 'name', label: 'REQUIREMENT', width: '' },
  { key: 'company', label: 'COMPANY', width: '' },
  { key: 'status', label: 'STATUS', width: '' },
  { key: 'stage', label: 'STAGE', width: '' },
  { key: 'budget', label: 'BUDGET', width: '' },
  { key: 'collection', label: 'COLLECTION', width: '' },
  { key: 'lastUpdated', label: 'LAST UPDATED', width: '' },
];

const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const NotProvided = () => <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>Not provided</span>;
const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  Active: { bg: '#2E9D4A', color: '#fff' },
  Draft: { bg: '#9CA3AF', color: '#fff' },
  Executed: { bg: '#005B94', color: '#fff' },
  Archived: { bg: '#6B7280', color: '#fff' },
};

function Pill({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 12px',
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 600,
        backgroundColor: bg,
        color,
      }}
    >
      {label}
    </span>
  );
}

function FilterButton({
  value,
  onChange,
  allLabel,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
  options: string[];
}) {
  return (
    <div style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          fontFamily: FONT,
          fontSize: 14,
          color: '#0F2A3D',
          background: '#fff',
          border: '1.5px solid #0F2A3D',
          borderRadius: 4,
          padding: '8px 34px 8px 9px',
          cursor: 'pointer',
          outline: 'none',
        }}
      >
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronsUpDown
        size={13}
        style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }}
      />
    </div>
  );
}

function RowMenu({ onAction, hasCollection, assessable }: { onAction: (a: string) => void; hasCollection: boolean; assessable: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const item = (label: string) => (
    <button
      key={label}
      onClick={() => {
        setOpen(false);
        onAction(label);
      }}
      className="hover:bg-gray-200/70"
      style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 24px 7px 16px', fontSize: 14, color: '#0F2A3D', fontFamily: FONT, background: 'transparent', border: 'none', cursor: 'pointer' }}
    >
      {label}
    </button>
  );

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        aria-label="Row actions"
        onClick={() => setOpen((o) => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', padding: '4px', lineHeight: 0, display: 'inline-flex' }}
      >
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '100%',
            zIndex: 30,
            minWidth: 190,
            background: '#fff',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            padding: '6px 0',
          }}
        >
          {item('View Requirement')}
          {item('Remove Requirement')}
          <div style={{ height: 1, background: '#E5E7EB', margin: '4px 0' }} />
          {hasCollection ? (
            <>
              {item('View Collection')}
              {item('Assess Collection')}
              {item('Add Space')}
              {item('Update Collection')}
              {item('Remove collection')}
            </>
          ) : (
            item('Create Collection')
          )}
        </div>
      )}
    </div>
  );
}

/** After a modal closes the cursor may rest on another row's pill; hold hover popovers briefly so the user isn't dropped into the wrong collection. */
let pillHoverBlockedUntil = 0;
const holdPillHover = () => { pillHoverBlockedUntil = Date.now() + 700; };

function CollectionPill({ req, onOpen, onAssess, onAdd, onUpdate }: { req: MvpRequirement & { collection: NonNullable<MvpRequirement['collection']> }; onOpen: () => void; onAssess: () => void; onAdd: () => void; onUpdate: () => void }) {
  const c = req.collection;
  const status = quickStatus(req);
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const needsUpdate = !!status && status.changes.length > 0;
  /** Every action closes the popover first, so it isn't left hanging open behind the modal or after it closes. */
  const act = (fn: () => void) => () => { clearTimeout(timer.current); setShow(false); fn(); };
  const secondary: React.CSSProperties = { height: 36, background: '#fff', color: '#374151', border: '1px solid #D1D5DB', borderRadius: 6, fontSize: 13, fontWeight: 500, fontFamily: FONT, cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 };
  const row =(Icon: typeof MapPin, label: string, n: number) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, padding: '3px 0' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#9CA3AF' }}>
        <Icon size={13} /> {label}
      </span>
      <span style={{ fontWeight: 700, color: '#0F2A3D' }}>{n} {n === 1 ? 'space' : 'spaces'}</span>
    </div>
  );
  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => { clearTimeout(timer.current); if (Date.now() >= pillHoverBlockedUntil) setShow(true); }}
      onMouseMove={() => { if (!show && Date.now() >= pillHoverBlockedUntil) setShow(true); }}
      onMouseLeave={() => { timer.current = setTimeout(() => setShow(false), 120); }}
    >
        <span
          onClick={onOpen}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 12px', whiteSpace: 'nowrap', borderRadius: 999, fontSize: 13, fontWeight: 600, background: '#E8F0FE', color: '#1D4ED8', border: '1px solid #D5E3FB', cursor: 'pointer' }}
        >
          {c.totalSpaces} spaces
        </span>
      {show && (
      <div style={{ position: 'absolute', left: '50%', bottom: '100%', transform: 'translateX(-50%)', paddingBottom: 6, zIndex: 40 }}>
      <div style={{ width: 240, padding: 0, fontFamily: FONT, background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.18)', border: '1px solid #E5E7EB' }}>
        <div style={{ padding: '12px 12px 10px' }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#0F2A3D' }}>{c.name}</div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>{c.totalSpaces} spaces total · Updated {c.updated}</div>
          {status && <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151', marginTop: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: status.status === 'Plenty' ? '#2E9D4A' : status.status === 'Few' ? '#E8A91C' : '#9CA3AF' }} />{status.text}</div>}
          {status && status.changes.length > 0 ? <div style={{ fontSize: 12.5, color: '#B45309', marginTop: 3, lineHeight: 1.4 }}>The requirement has changed since this collection was built: {status.changes.join('; ')}.</div> : status?.stale ? <div style={{ fontSize: 12.5, color: '#B45309', marginTop: 3, lineHeight: 1.4 }}>The collection has changed since it was last assessed.</div> : null}
        </div>
        <div style={{ borderTop: '1px solid #E5E7EB', padding: '8px 12px' }}>
          {row(MapPin, c.location, c.locationSpaces)}
          {row(DollarSign, c.budgetLabel, c.budgetSpaces)}
          {row(Users, c.peopleLabel, c.peopleSpaces)}
        </div>
        <div style={{ borderTop: '1px solid #E5E7EB', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          <div style={{ padding: '8px 12px', borderRight: '1px solid #E5E7EB' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#0F2A3D' }}>{c.saved}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>Saved</div>
          </div>
          <div style={{ padding: '8px 12px' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#0F2A3D' }}>{c.shortlisted}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>Shortlisted</div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #E5E7EB', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={act(onOpen)}
            className="cp-primary"
            style={{ width: '100%', height: 36, background: '#005B94', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            View Collection <ArrowRight size={14} />
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {needsUpdate && <button type="button" onClick={act(onUpdate)} className="cp-secondary" style={{ ...secondary, gridColumn: '1 / -1' }}><RefreshCw size={14} />Update Collection</button>}
            <button type="button" onClick={act(onAssess)} className="cp-secondary" style={secondary}><Bot size={14} />Assess</button>
            <button type="button" onClick={act(onAdd)} className="cp-secondary" style={secondary}><Plus size={14} />Add Space</button>
          </div>
          <style>{`.cp-primary:hover{background:#004D7D!important}.cp-secondary:hover{background:#F8F9FA!important;border-color:#9CA3AF!important}.cp-primary:focus-visible,.cp-secondary:focus-visible{outline:3px solid rgba(0,91,148,.35);outline-offset:2px}`}</style>
        </div>
      </div>
      </div>
      )}
    </div>
  );
}



/** A collection that is really in LiquidSpace always links to its real address, even if an older session saved a placeholder. */
function withRealCollectionUrl(r: MvpRequirement): MvpRequirement {
  const real = r.collection ? realCollectionFor(r.details.location || r.city) : undefined;
  if (r.collection && real && r.collection.name === real.name && r.collection.url !== real.url) {
    return { ...r, collection: { ...r.collection, url: real.url } };
  }
  return r;
}

export function RequirementsHome() {
  const [rows, setRows] = useRequirements();
  const [statusFilter, setStatusFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' });
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailIdRaw] = useState<string | null>(null);
  const [collectionForId, setCollectionForId] = useState<string | null>(null);
  const [assessForId, setAssessForId] = useState<string | null>(null);
  const [addForId, setAddForId] = useState<string | null>(null);
  const [updateForId, setUpdateForId] = useState<string | null>(null);
  useEffect(() => { rows.forEach(ensureBasis); }, [rows]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [fromLicense, setFromLicense] = useState('');
  useEffect(() => {
    const lic = searchParams.get('fromLicense');
    if (lic) {
      setFromLicense(lic); setCreateOpen(true);
      const next = new URLSearchParams(searchParams); next.delete('fromLicense'); setSearchParams(next, { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A link from a shared email (?requirement=<id>&open=assess) opens that requirement's assessment, or its details.
  useEffect(() => {
    const id = searchParams.get('requirement');
    if (!id) return;
    const r = rows.find((x) => x.id === id);
    if (r) {
      if (searchParams.get('open') === 'assess' && r.collection) setAssessForId(r.id);
      else setDetailIdRaw(r.id);
    } else {
      toast.error("That requirement isn't in this demo. It may have been created in another browser.");
    }
    const next = new URLSearchParams(searchParams); next.delete('requirement'); next.delete('open'); setSearchParams(next, { replace: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setDetailId = (id: string | null) => {
    setDetailIdRaw(id);
    if (id) setRows((rs) => rs.map((r) => (r.id === id && r.origin && !r.origin.seen ? { ...r, origin: { ...r.origin, seen: true } } : r)));
  };

  // Keep hub-originated requirements (and their seen state/edits) for the browser session.
  const hydrated = useRef(false);
  useEffect(() => {
    if (!hydrated.current) return;
    try { window.sessionStorage.setItem('tm.originatedRequirements', JSON.stringify(rows.filter((r) => r.origin))); } catch { /* ignore */ }
  }, [rows]);

  // Restore hub-originated requirements from this browser session, then ingest any new one from the URL.
  useEffect(() => {
    const KEY = 'tm.originatedRequirements';
    const load = (): MvpRequirement[] => {
      try { const v = JSON.parse(window.sessionStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
    };
    const save = (list: MvpRequirement[]) => { try { window.sessionStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ } };

    let incoming: MvpRequirement | null = null;
    if (searchParams.get('newReq') === '1') {
      const p = searchParams;
      const o = readHubOrigin(p);
      const reqId = p.get('reqId') ?? `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
      const company = p.get('company') ?? 'Unknown';
      const city = p.get('city') ?? 'Unknown';
      const state = p.get('state') ?? '';
      const monthly = Number.isFinite(parseInt(p.get('estMonthly') ?? '', 10))
        ? parseInt(p.get('estMonthly') as string, 10)
        : Math.round((parseInt(p.get('estValue') ?? '', 10) || 0) / 12);
      const seats = parseInt(p.get('seats') ?? '', 10) || 0;
      const today = new Date().toISOString().slice(0, 10);
      const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const summary = [
        o.verdict && `Verdict: ${formatVerdict(o.verdict)}`,
        o.hubPurpose && `Hub purpose: ${formatPurpose(o.hubPurpose)}`,
        o.hvsScore != null && `HVS score: ${o.hvsScore}`,
        o.annualNetSaving != null && `Net saving: ${formatUsd(o.annualNetSaving)}/yr`,
        o.paybackMonths != null && `Payback: ${o.paybackMonths} months`,
      ].filter(Boolean) as string[];
      incoming = {
        id: `hub-${reqId}`,
        name: `${city} Hub`,
        company,
        status: 'Active',
        stage: 'Intake',
        budget: monthly,
        city,
        lastUpdated: today,
        agentTasks: 0,
        collection: null,
        details: {
          ...EMPTY_DETAILS,
          dealId: reqId,
          createdDate: today,
          location: `${city}${state ? `, ${state}` : ''}`,
          capacity: seats ? String(seats) : '',
          size: seats ? String(seats * 75) : '',
          workspaceType: p.get('workspaceType') ?? '',
          configuration: o.configuration === 'Collection of spaces' ? 'Collection of spaces' : 'Single space',
          tasks: defaultTasks('Intake'),
          team: defaultTeam(),
          events: [{ id: `e-${Date.now()}`, type: 'created', title: 'Requirement Created', description: `${city} Hub requirement originated from Workplace Strategist (Hub Locator) for ${company}.`, date: dispDate, actor: CURRENT_USER_EMAIL }],
          notes: summary.length ? [{ author: 'Workplace Strategist', date: dispDate, text: summary.join(' · ') }] : [],
        },
        origin: { source: o.source, reqId, backUrl: o.backUrl, seen: false, summary },
      };
      window.history.replaceState({}, '', window.location.pathname);
    }

    const stored = load().map(withRealCollectionUrl).filter((r) => r.id !== incoming?.id);
    const merged = incoming ? [incoming, ...stored] : stored;
    if (incoming) save(merged);
    setRows((rs) => [...merged.filter((m) => !rs.some((r) => r.id === m.id)), ...rs]);
    hydrated.current = true;
    if (incoming) toast.success(`Requirement ${incoming.origin!.reqId} created from Hub Locator.`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uniq = (f: (r: MvpRequirement) => string) => Array.from(new Set(rows.map(f)));

  const filtered = useMemo(() => {
    const out = rows.filter(
      (r) =>
        (!statusFilter || r.status === statusFilter) &&
        (!stageFilter || r.stage === stageFilter) &&
        (!cityFilter || r.city === cityFilter),
    );
    const val = (r: MvpRequirement): string | number =>
      sort.key === 'collection' ? (r.collection ? r.collection.totalSpaces : -1) : sort.key === 'budget' ? (r.budget ?? -1) : (r as any)[sort.key];
    out.sort((a, b) => {
      const x = val(a), y = val(b);
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.dir === 'asc' ? c : -c;
    });
    return out;
  }, [rows, statusFilter, stageFilter, cityFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);

  const active = rows.filter((r) => r.status === 'Active');
  const metrics = [
    { label: 'REQUIREMENT COSTS', value: money(active.reduce((s, r) => s + (r.budget ?? 0), 0)), sub: 'Total estimated value of active requirements', Icon: TrendingUp, color: '#10B981' },
    { label: 'ACTIVE REQUIREMENTS', value: String(active.length), sub: 'Number of requirements currently moving through workflow', Icon: FileText, color: '#0694A2' },
    { label: 'COLLECTIONS CREATED', value: String(rows.filter((r) => r.collection).length), sub: 'Total collections generated for requirements', Icon: CircleDot, color: '#0369A1' },
    { label: 'AGENT TASKS COMPLETED', value: String(rows.reduce((s, r) => s + r.agentTasks, 0)), sub: 'Total tasks executed by agents', Icon: Zap, color: '#1E3A5F' },
  ];

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

  const buildRequirement = (d: NewRequirementData, seq: number): MvpRequirement => {
    const today = new Date().toISOString().slice(0, 10);
    const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const budget = d.budget.trim() === '' ? null : Number(d.budget);
    // Anything required for Active that's missing means this is saved as a Draft, whatever status was selected.
    const missing = ACTIVE_REQUIRED.filter((k) => !String(d[k] ?? '').trim());
    const status = (missing.length ? 'Draft' : d.status) as MvpRequirement['status'];
    const company = d.company.trim();
    const events: MvpRequirement['details']['events'] = [
      { id: `e-${Date.now()}-${seq}`, type: 'created', title: missing.length ? 'Draft Created' : 'Requirement Created', description: company ? `${d.name} ${missing.length ? 'draft' : 'requirement'} created for ${company}` : `${d.name} ${missing.length ? 'draft' : 'requirement'} created`, date: dispDate, actor: CURRENT_USER_EMAIL },
    ];
    const notes: MvpRequirement['details']['notes'] = [];
    if (d.intake) {
      // One note: the complete source plus the open questions (a requirement takes a single initial note).
      const qs = d.intake.questions.length
        ? `\n\nOpen questions:\n${d.intake.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
        : '';
      const lic = d.intake.licenseId ? DEMO_LICENSES[d.intake.licenseId] : undefined;
      const fmtD = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const renewal = lic
        ? `Renewal of license ${lic.licenseId} · Incumbent: ${lic.operator} · ${lic.termEnd ? `Term ends ${fmtD(lic.termEnd)}` : 'Auto-renews'}${lic.noticeDate ? ` · Customer must decide by ${fmtD(lic.noticeDate)}` : ''}`
        : '';
      const src = d.intake.sourceText ? `Source provided by Sales (${d.intake.sourceLabel}), kept in full:\n\n${d.intake.sourceText}` : '';
      notes.push({ author: AGENT_NAME, date: dispDate, text: ([renewal, src].filter(Boolean).join('\n\n') + qs).trim() });
      events.push({
        id: `e-${Date.now()}-${seq}-agent`, type: 'note', title: 'Draft Prepared',
        description: `${AGENT_NAME} drafted this requirement from ${d.intake.sourceLabel}${d.intake.licenseId ? ` and license ${d.intake.licenseId}` : ''}. Reviewed and saved by Sales.`,
        date: dispDate, actor: AGENT_EMAIL,
      });
    }
    const loc = d.location.trim();
    // Details the customer still owes: a Task assigned to the customer, so it shows on the Tasks page.
    const owed = d.intake?.questions ?? [];
    const tasks = defaultTasks('Intake');
    if (owed.length) {
      const who = d.intake?.contact || company || 'Customer';
      tasks.push({
        id: 'intake-complete-missing-details', stage: 'Intake', name: `Complete missing details for ${loc || d.name} requirement`,
        description: `${owed.length} ${owed.length === 1 ? 'detail is' : 'details are'} still missing. The message to send is in the task notes.`,
        status: 'Not Started', assignee: `${who} (customer)`, dueDate: '', dependsOn: '',
        output: missingDetailsMessage(loc || d.name, owed, d.intake?.contact),
      });
      events.push({ id: `e-${Date.now()}-${seq}-task`, type: 'task', title: 'Task Added', description: `'Complete missing details for ${loc || d.name} requirement' assigned to ${who} (customer).`, date: dispDate, actor: AGENT_EMAIL });
    }
    return {
      id: `req-${Date.now()}-${seq}`,
      name: d.name,
      company,
      status,
      stage: 'Intake',
      budget,
      city: loc,
      lastUpdated: today,
      agentTasks: d.intake ? 1 : 0,
      collection: null,
      details: {
        ...EMPTY_DETAILS,
        createdDate: today,
        tasks,
        team: defaultTeam(),
        events,
        notes,
        provenance: d.prov ? Object.fromEntries(Object.entries(d.prov).map(([k, v]) => [k, v as FieldProvenance])) : undefined,
        intake: d.intake,
        location: d.location,
        capacity: d.capacity,
        size: d.size,
        workspaceType: d.workspaceType,
        configuration: d.configuration,
        programNeeds: d.programNeeds,
        amenityNeeds: d.amenityNeeds,
        otherFunctional: d.otherFunctional,
        startDate: d.startDate,
        termLength: d.termLength,
        closeDate: d.closeDate,
        otherCommercial: d.otherCommercial,
      },
    };
  };

  const handleCreate = (items: NewRequirementData[]) => {
    const created = items.map((d, i) => buildRequirement(d, i));
    setRows((rs) => [...created, ...rs]);
    // Make sure the new requirement is visible: clear filters and show newest first.
    setStatusFilter(''); setStageFilter(''); setCityFilter(''); setSort({ key: 'lastUpdated', dir: 'desc' }); setPage(1);
    const drafts = created.filter((c, i) => c.status === 'Draft' && items[i].status !== 'Draft');
    const base = created.length === 1 ? `Requirement "${created[0].name}" ${created[0].status === 'Draft' ? 'saved as a Draft' : 'created'}.` : `${created.length} requirements created: ${created.map((c) => c.name).join(', ')}.`;
    const nQ = items.reduce((n, it) => n + (it.intake?.questions.length ?? 0), 0);
    const qNote = nQ ? ` ${nQ} open question${nQ === 1 ? '' : 's'} saved with ${created.length === 1 ? 'it' : 'them'}.` : '';
    toast.success((drafts.length ? `${base} ${drafts.length === 1 && created.length === 1 ? 'Some details are not provided yet.' : `${drafts.length} saved as Drafts: some details are not provided yet.`}` : base) + qNote);
  };

  const openCollection = (req: MvpRequirement) => {
    const url = withRealCollectionUrl(req).collection?.url;
    if (url) window.open(url, '_blank', 'noopener');
    else toast.info('This collection has no LiquidSpace link in the demo.');
  };

  const capLabel = (cap: string) => {
    const n = parseInt(cap, 10);
    if (!Number.isFinite(n) || n <= 0) return 'Headcount not provided';
    const [lo, hi] = capacityBand(n);
    return `For ${lo}-${hi} people`;
  };
  /** All creation paths end here: the Collection is associated with the requirement. */
  const applyCollection = (req: MvpRequirement, o: CollectionOutcome) => {
    const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const collection = {
      name: o.name, url: o.url, totalSpaces: o.spaces,
      location: req.details.location || req.city ? `In ${req.details.location || req.city}` : 'Location not provided', locationSpaces: o.locationSpaces,
      budgetLabel: req.budget == null ? 'Budget not provided' : `Within ${money(req.budget)}/mo`, budgetSpaces: o.budgetSpaces,
      peopleLabel: capLabel(req.details.capacity), peopleSpaces: o.peopleSpaces,
      saved: o.saved, shortlisted: o.shortlisted, updated: dispDate,
    };
    const how = o.method === 'agent' ? `created by the Collection Agent`
      : o.method === 'manual' ? 'created in LiquidSpace by Sales' : 'linked by Sales';
    const stamp = Date.now();
    const events: MvpRequirement['details']['events'] = o.method === 'agent'
      ? [
          { id: `e-${stamp}-c`, type: 'collection', title: 'Collection Created', description: `${o.name} collection ${how} for ${req.name} requirement.`, date: dispDate, actor: 'sourcing.agent@ai.liquidspace.com' },
          { id: `e-${stamp}-a`, type: 'collection', title: 'Collection Assessed', description: o.assessment?.summary ?? `${o.name} was assessed against the requirement.`, date: dispDate, actor: 'assessment.agent@ai.liquidspace.com' },
        ]
      : [{ id: `e-${stamp}-l`, type: 'collection', title: o.method === 'manual' ? 'Collection Created' : 'Collection Linked', description: `${o.name} collection ${how} for ${req.name} requirement.`, date: dispDate, actor: CURRENT_USER_EMAIL }];
    const assessNote = o.assessment ? [o.assessment.summary, ...o.assessment.gaps.map((g) => `• ${g}`)].join('\n') : '';
    const createNote = o.method === 'agent'
      ? (o.spaces === 0 ? `I created an empty “${o.name}” Collection because no suitable LiquidSpace inventory was found.\n${o.url}` : `I created “${o.name}” with ${o.spaces} space${o.spaces === 1 ? '' : 's'} from LiquidSpace inventory.\n${o.url}`)
      : (o.method === 'manual'
        ? `Collection “${o.name}” created in LiquidSpace by Sales and linked to this requirement. Spaces are added in LiquidSpace.\n${o.url}`
        : `Existing LiquidSpace Collection “${o.name}” linked by Sales.\n${o.url}`);
        setRows((rs) => rs.map((r) => r.id !== req.id ? r : {
      ...r,
      collection,
      lastUpdated: new Date().toISOString().slice(0, 10),
      agentTasks: r.agentTasks + (o.method === 'agent' ? 2 : 0),
      details: {
        ...r.details,
        events: [...r.details.events, ...events],
        tasks: r.details.tasks.map((t) => {
          if (t.stage === 'Evaluation' && t.name === 'Create Collection') return { ...t, status: 'Completed' as const, assignee: o.method === 'agent' ? 'Market Sourcing Agent' : t.assignee, output: createNote };
          if (o.method === 'agent' && t.stage === 'Evaluation' && t.name === 'Assess Collection') return { ...t, status: 'Completed' as const, assignee: 'Collection Assessment Agent', output: assessNote };
          return t;
        }),
      },
    }));
    toast.success(o.method === 'agent' ? `“${o.name}” created and assessed.` : o.method === 'manual' ? `“${o.name}” created in LiquidSpace.` : `“${o.name}” linked.`);
  };

  /** An assessment run is logged on the requirement's timeline (the first run, or one after something changed). */
  const logAssessment = (req: MvpRequirement, text: string) => {
    const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setRows((rs) => rs.map((r) => (r.id !== req.id ? r : {
      ...r,
      details: { ...r.details, events: [...r.details.events, { id: `e-${Date.now()}-as`, type: 'collection', title: 'Collection Assessed', description: text, date: dispDate, actor: 'assessment.agent@ai.liquidspace.com' }] },
    })));
  };

  /** Update collection: search again with the current requirement, record it, and show the result. */
  const updateCollection = (req: MvpRequirement) => {
    const p = applyUpdate(req);
    setUpdateForId(null);
    if (!p) return;
    const a = assessReq(req);
    const today = new Date();
    const dispDate = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setRows((rs) => rs.map((r) => (r.id !== req.id || !r.collection ? r : {
      ...r,
      collection: { ...r.collection, totalSpaces: a?.total ?? r.collection.totalSpaces, locationSpaces: a?.inArea ?? r.collection.locationSpaces, budgetSpaces: a?.withinBudget ?? r.collection.budgetSpaces, peopleSpaces: a?.forPeople ?? r.collection.peopleSpaces, updated: dispDate },
      lastUpdated: today.toISOString().slice(0, 10),
      details: { ...r.details, events: [...r.details.events, { id: `e-${Date.now()}-up`, type: 'collection', title: 'Collection Updated', description: `Searched again with the current requirement: ${p.add} added, ${p.remove} removed.`, date: dispDate, actor: 'sourcing.agent@ai.liquidspace.com' }] },
    })));
    toast.success(`Collection updated: ${p.add} added, ${p.remove} removed.`);
    setAssessForId(req.id);
  };

  /** A space added by hand: the collection grows by one, and the timeline says so. */
  const logAdded = (req: MvpRequirement, sp: { title: string }, text: string) => {
    const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setRows((rs) => rs.map((r) => (r.id !== req.id || !r.collection ? r : {
      ...r,
      collection: { ...r.collection, totalSpaces: r.collection.totalSpaces + 1 },
      details: { ...r.details, events: [...r.details.events, { id: `e-${Date.now()}-sp`, type: 'collection', title: 'Spaces Added', description: text, date: dispDate, actor: CURRENT_USER_EMAIL }] },
    })));
    toast.success(`Space added · ${sp.title} → ${req.collection?.name ?? 'collection'}`);
  };

  const handleAction = (req: MvpRequirement, action: string) => {
    if (action === 'Remove Requirement') {
      setRows((rs) => rs.filter((r) => r.id !== req.id));
      toast.success(`Requirement "${req.name}" removed.`);
    } else if (action === 'Remove collection') {
      setRows((rs) =>
        rs.map((r) => (r.id === req.id ? { ...r, collection: null } : r)),
      );
      toast.success(`Collection for "${req.name}" removed.`);
    } else if (action === 'Create Collection') {
      setCollectionForId(req.id);
    } else if (action === 'Assess Collection') {
      setAssessForId(req.id);
    } else if (action === 'Add Space') {
      setAddForId(req.id);
    } else if (action === 'Update Collection') {
      setUpdateForId(req.id);
    } else if (action === 'View Collection') {
      openCollection(req);
    } else if (action === 'View Requirement') {
      setDetailId(req.id);
    } else {
      toast.info(`${action} is not available in the demo yet.`);
    }
  };

  const th: React.CSSProperties = {
    padding: '14px 16px',
    textAlign: 'left',
    fontSize: 12,
    fontWeight: 700,
    color: '#0F2A3D',
    letterSpacing: '0.04em',
    fontFamily: FONT,
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  };
  const td: React.CSSProperties = { padding: '14px 16px', fontSize: 14, color: '#0F2A3D', fontFamily: FONT };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8F9FA', fontFamily: FONT }}>
      <PageHeader
        variant="light"
        breadcrumb={["Transaction Manager"]}
        maxWidth={1280}
        icon={<FileText />}
        title="Requirements"
        subtitle="Manage your workspace requirements and track opportunities."
      >
        <button type="button" onClick={() => setCreateOpen(true)} style={{ height: 36, padding: '0 16px', borderRadius: 12, border: '1px solid #005b94', backgroundColor: '#005b94', color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'Inter, sans-serif', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} className="hover:opacity-90">New Requirement</button>
      </PageHeader>

      <div className="max-w-7xl mx-auto" style={{ padding: '16px 32px 48px' }}>
        {/* Metric cards (demo treatment) */}
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {metrics.map((m) => (
            <div key={m.label} className="rounded-xl bg-white flex flex-col" style={{ padding: '18px 20px 14px', border: '1px solid #E5E7EB', minHeight: '116px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#9CA3AF', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>{m.label}</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: m.color, letterSpacing: '-0.5px', marginBottom: '4px', lineHeight: 1.1 }}>{m.value}</div>
              <div style={{ fontSize: '12px', color: '#6B7280', lineHeight: 1.4, flex: 1 }}>{m.sub}</div>
              <div style={{ marginTop: '10px' }}><m.Icon className="h-4 w-4" style={{ color: m.color }} /></div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div style={{ background: '#fff', borderRadius: 20, padding: 20, marginTop: 20, boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}>
          <div style={{ border: '1px solid #E5E7EB', borderRadius: 20, padding: '40px 20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 20, borderBottom: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <FilterButton value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} allLabel="All Statuses" options={uniq((r) => r.status)} />
                <FilterButton value={stageFilter} onChange={(v) => { setStageFilter(v); setPage(1); }} allLabel="All Stages" options={uniq((r) => r.stage)} />
                <FilterButton value={cityFilter} onChange={(v) => { setCityFilter(v); setPage(1); }} allLabel="All Cities" options={uniq((r) => r.city).filter(Boolean)} />
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 24, tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ background: '#F3F4F6' }}>
                  {COLUMNS.map((c) => (
                    <th key={c.key} style={{ ...th, width: c.width || undefined }} onClick={() => toggleSort(c.key)}>
                      {c.label}{' '}
                      {sort.key === c.key ? (
                        <ArrowUp size={12} style={{ display: 'inline', transform: sort.dir === 'desc' ? 'rotate(180deg)' : undefined }} />
                      ) : (
                        <ArrowUpDown size={12} style={{ display: 'inline', color: '#6B7280' }} />
                      )}
                    </th>
                  ))}
                  <th style={{ ...th, width: 56, cursor: 'default' }} />
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ ...td, textAlign: 'center', color: '#9CA3AF', padding: 40 }}>
                      No requirements match your filters.
                    </td>
                  </tr>
                ) : (
                  visible.map((r, i) => (
                    <tr key={r.id} onClick={() => setDetailId(r.id)} style={{ borderTop: '1px solid #E5E7EB', background: r.origin && !r.origin.seen ? '#E8F4FD' : i % 2 ? '#F9FAFB' : '#fff', boxShadow: r.origin && !r.origin.seen ? 'inset 4px 0 0 #0D619B' : undefined, cursor: 'pointer' }}>
                      <td style={{ ...td, minWidth: 170 }}>
                        {r.name}
                        {r.origin && !r.origin.seen && (
                          <span style={{ display: 'inline-block', marginLeft: 8, padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: '#0D619B', color: '#fff', verticalAlign: 'middle' }}>NEW</span>
                        )}
                      </td>
                      <td style={td}>{r.company || <NotProvided />}</td>
                      <td style={td}><Pill label={r.status} {...(({ bg, color }) => ({ bg, color }))(STATUS_STYLE[r.status])} /></td>
                      <td style={td}><Pill label={r.stage} bg="#E8A91C" color="#fff" /></td>
                      <td style={td}>{r.budget == null ? <NotProvided /> : money(r.budget)}</td>
                      <td style={{ ...td, paddingRight: 48 }} onClick={(e) => e.stopPropagation()}>{r.collection ? (
                          <CollectionPill req={r as MvpRequirement & { collection: NonNullable<MvpRequirement['collection']> }} onOpen={() => openCollection(r)} onAssess={() => setAssessForId(r.id)} onAdd={() => setAddForId(r.id)} onUpdate={() => setUpdateForId(r.id)} />
                        ) : (
                          <button
                            onClick={() => setCollectionForId(r.id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 12px', borderRadius: 999, fontSize: 13, fontWeight: 600, background: '#fff', color: INK, border: '1px solid #E5E7EB', cursor: 'pointer', fontFamily: FONT, whiteSpace: 'nowrap' }}
                          >
                            Create Collection
                          </button>
                        )}</td>
                      <td style={td}>{fmtDate(r.lastUpdated)}</td>
                      <td style={{ ...td, textAlign: 'right', padding: '14px 12px 14px 0' }} onClick={(e) => e.stopPropagation()}>
                        <RowMenu hasCollection={!!r.collection} assessable onAction={(a) => handleAction(r, a)} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, fontSize: 15, color: '#9CA3AF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>Show</span>
                <div style={{ position: 'relative' }}>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                    style={{ appearance: 'none', WebkitAppearance: 'none', fontFamily: FONT, fontSize: 14, color: '#0F2A3D', border: '1.5px solid #0F2A3D', borderRadius: 4, padding: '8px 30px 8px 9px', background: '#fff' }}
                  >
                    {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <ChevronsUpDown size={13} style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }} />
                </div>
                <span>entries</span>
                <span>{filtered.length === 0 ? '0' : `${start + 1} - ${start + visible.length}`} of {filtered.length}</span>
              </div>
              <div style={{ display: 'flex', border: '1px solid #E5E7EB', borderRadius: 6, overflow: 'hidden' }}>
                <button onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1} style={{ padding: '10px 12px', background: '#fff', border: 'none', color: '#6B7280', fontFamily: FONT, fontSize: 15, cursor: current === 1 ? 'default' : 'pointer' }}>Previous</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)} style={{ minWidth: 32, padding: '10px 8px', border: 'none', fontFamily: FONT, fontSize: 15, cursor: 'pointer', background: p === current ? '#0D619B' : '#fff', color: p === current ? '#fff' : '#0F2A3D' }}>{p}</button>
                ))}
                <button onClick={() => setPage(Math.min(totalPages, current + 1))} disabled={current === totalPages} style={{ padding: '10px 12px', background: '#fff', border: 'none', color: '#0F2A3D', fontFamily: FONT, fontSize: 15, cursor: current === totalPages ? 'default' : 'pointer' }}>Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateCollectionModal
        requirement={rows.find((r) => r.id === collectionForId) ?? null}
        onClose={() => setCollectionForId(null)}
        onComplete={applyCollection}
      />
      <UpdateCollectionModal
        requirement={rows.find((r) => r.id === updateForId) ?? null}
        onClose={() => { holdPillHover(); setUpdateForId(null); }}
        onConfirm={updateCollection}
      />
      <AddSpaceModal
        requirement={rows.find((r) => r.id === addForId) ?? null}
        onClose={() => { holdPillHover(); setAddForId(null); }}
        onAdded={logAdded}
        addSpace={addSpace}
      />
      <AssessCollectionModal
        requirement={rows.find((r) => r.id === assessForId) ?? null}
        onClose={() => { holdPillHover(); setAssessForId(null); }}
        onAssessed={logAssessment}
        onUpdate={(r) => { setAssessForId(null); setUpdateForId(r.id); }}
        onGroupChange={(r, text) => {
          const dispDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          setRows((rs) => rs.map((x) => (x.id !== r.id || !x.collection ? x : {
            ...x,
            collection: { ...x.collection, shortlisted: shortlistCount(r) },
            details: { ...x.details, events: [...x.details.events, { id: `e-${Date.now()}-gr`, type: 'collection', title: 'Shortlist Updated', description: text, date: dispDate, actor: CURRENT_USER_EMAIL }] },
          })));
        }}
      />
      <RequirementDetailsModal
        requirement={rows.find((r) => r.id === detailId) ?? null}
        isOpen={detailId !== null}
        onClose={() => setDetailId(null)}
        onSave={(u) => setRows((rs) => rs.map((r) => (r.id === u.id ? u : r)))}
        collectionActions={{ view: (r) => openCollection(r), assess: (r) => setAssessForId(r.id), add: (r) => setAddForId(r.id), update: (r) => setUpdateForId(r.id) }}
      />
      <NewRequirementModal existing={rows.map((r) => ({ name: r.name, company: r.company, city: r.city, capacity: r.details.capacity }))} isOpen={createOpen} onClose={() => { setCreateOpen(false); setFromLicense(''); }} onCreate={handleCreate} initialLicenseId={fromLicense || undefined} />
    </div>
  );
}
