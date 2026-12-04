import { PageHeader } from './PageHeader';
import { T, StatCard, SelectFilter, Pager, StatusBadge, thList, tdList } from './wm/ds';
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
import { quickStatus, addSpace, applyUpdate, ensureBasis, shortlistCount, assess as assessReq } from './data/assessmentAgent';
import { RequirementDetailsModal } from './RequirementDetailsModal';
import { useSearchParams } from 'react-router-dom';
import { readHubOrigin, formatVerdict, formatPurpose, formatUsd } from './hubOrigin';
import { useRequirements } from './data/requirementsStore';
import { useCollectionFlow, CollectionPill, withRealCollectionUrl } from './collections/CollectionFlow';
import { TrackerSummary, ViewTabs, StageBoard, DatesTimeline, attentionOf, VIEW_FRAME_H, type Attention, type TrackerView } from './requirements/RequirementViews';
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

export function RequirementsHome() {
  const [rows, setRows] = useRequirements();
  const [statusFilter, setStatusFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [flag, setFlag] = useState<Attention | null>(null);
  const [view, setViewRaw] = useState<TrackerView>(() => {
    try { const v = window.localStorage.getItem('tm.requirementsView'); return v === 'board' || v === 'timeline' ? v : 'table'; } catch { return 'table'; }
  });
  /** Each person's last view is remembered in this browser. */
  const setView = (v: TrackerView) => { setViewRaw(v); try { window.localStorage.setItem('tm.requirementsView', v); } catch { /* ignore */ } };
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' });
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailIdRaw] = useState<string | null>(null);
  const flow = useCollectionFlow(rows, setRows);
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
      if (searchParams.get('open') === 'assess' && r.collection) flow.assess(r);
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
        (!cityFilter || r.city === cityFilter) &&
        (!flag || attentionOf(r).has(flag)),
    );
    const val = (r: MvpRequirement): string | number =>
      sort.key === 'collection' ? (r.collection ? r.collection.totalSpaces : -1) : sort.key === 'budget' ? (r.budget ?? -1) : (r as any)[sort.key];
    out.sort((a, b) => {
      const x = val(a), y = val(b);
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.dir === 'asc' ? c : -c;
    });
    return out;
  }, [rows, statusFilter, stageFilter, cityFilter, flag, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);

  const active = rows.filter((r) => r.status === 'Active');
  const metrics = [
    { label: 'Requirement costs', value: money(active.reduce((s, r) => s + (r.budget ?? 0), 0)), sub: 'Estimated value of active requirements', Icon: TrendingUp, tone: 'green' as const },
    { label: 'Active requirements', value: String(active.length), sub: 'Moving through the workflow', Icon: FileText, tone: 'blue' as const },
    { label: 'Collections created', value: String(rows.filter((r) => r.collection).length), sub: 'Generated for requirements', Icon: CircleDot, tone: 'purple' as const },
    { label: 'Agent tasks completed', value: String(rows.reduce((s, r) => s + r.agentTasks, 0)), sub: 'Executed by agents', Icon: Zap, tone: 'amber' as const },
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
    setStatusFilter(''); setStageFilter(''); setCityFilter(''); setFlag(null); setView('table'); setSort({ key: 'lastUpdated', dir: 'desc' }); setPage(1);
    const drafts = created.filter((c, i) => c.status === 'Draft' && items[i].status !== 'Draft');
    const base = created.length === 1 ? `Requirement "${created[0].name}" ${created[0].status === 'Draft' ? 'saved as a Draft' : 'created'}.` : `${created.length} requirements created: ${created.map((c) => c.name).join(', ')}.`;
    const nQ = items.reduce((n, it) => n + (it.intake?.questions.length ?? 0), 0);
    const qNote = nQ ? ` ${nQ} open question${nQ === 1 ? '' : 's'} saved with ${created.length === 1 ? 'it' : 'them'}.` : '';
    toast.success((drafts.length ? `${base} ${drafts.length === 1 && created.length === 1 ? 'Some details are not provided yet.' : `${drafts.length} saved as Drafts: some details are not provided yet.`}` : base) + qNote);
  };

  const handleAction = (req: MvpRequirement, action: string) => {
    if (action === 'Remove Requirement') {
      setRows((rs) => rs.filter((r) => r.id !== req.id));
      toast.success(`Requirement "${req.name}" removed.`);
    } else if (action === 'Remove collection') {
      flow.remove(req);
    } else if (action === 'Create Collection') {
      flow.create(req);
    } else if (action === 'Assess Collection') {
      flow.assess(req);
    } else if (action === 'Add Space') {
      flow.add(req);
    } else if (action === 'Update Collection') {
      flow.update(req);
    } else if (action === 'View Collection') {
      flow.view(req);
    } else if (action === 'View Requirement') {
      setDetailId(req.id);
    } else {
      toast.info(`${action} is not available in the demo yet.`);
    }
  };

  const th = thList;
  const td = tdList;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8F9FA', fontFamily: FONT }}>
      <PageHeader
        variant="light"
        breadcrumb={["Transaction Manager"]}
        maxWidth={1280}
        icon={<FileText />}
        title="Requirements Tracker"
        subtitle="Track every workspace requirement from intake to handoff: its stage, how well its collection fits and when it closes."
      >
        <button type="button" onClick={() => setCreateOpen(true)} style={{ height: 36, padding: '0 16px', borderRadius: 12, border: '1px solid #005b94', backgroundColor: '#005b94', color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'Inter, sans-serif', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} className="hover:opacity-90">New Requirement</button>
      </PageHeader>

      <div className="max-w-7xl mx-auto" style={{ padding: '16px 32px 48px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <TrackerSummary rows={rows} flag={flag} onFlag={(f) => { setFlag(f); setPage(1); }} />

        <ViewTabs
          view={view}
          onView={setView}
          counts={{ table: filtered.length, board: filtered.length, timeline: filtered.length }}
          right={<>
            <SelectFilter value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} allLabel="All statuses" options={uniq((r) => r.status)} />
            <SelectFilter value={stageFilter} onChange={(v) => { setStageFilter(v); setPage(1); }} allLabel="All stages" options={uniq((r) => r.stage)} />
            <SelectFilter value={cityFilter} onChange={(v) => { setCityFilter(v); setPage(1); }} allLabel="All cities" options={uniq((r) => r.city).filter(Boolean)} />
            {(statusFilter || stageFilter || cityFilter || flag) && (
              <button type="button" onClick={() => { setStatusFilter(''); setStageFilter(''); setCityFilter(''); setFlag(null); setPage(1); }} style={{ height: 36, padding: '0 8px', border: 0, background: 'transparent', color: T.ls500, fontSize: 13, fontWeight: 600, fontFamily: FONT, cursor: 'pointer' }}>Clear filters</button>
            )}
          </>}
        />

        {view === 'board' && <StageBoard rows={filtered} onOpen={(r) => setDetailId(r.id)} onCreateCollection={(r) => flow.create(r)} />}
        {view === 'timeline' && <DatesTimeline rows={filtered} onOpen={(r) => setDetailId(r.id)} />}

        {/* Table card */}
        {view === 'table' && <div className="ls-card" style={{ overflow: 'visible', minHeight: VIEW_FRAME_H, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  {COLUMNS.map((c, ci) => (
                    <th key={c.key} style={{ ...th, paddingLeft: ci === 0 ? 20 : 16, width: c.width || undefined }} onClick={() => toggleSort(c.key)}>
                      {c.label}{' '}
                      {sort.key === c.key ? (
                        <ArrowUp size={12} style={{ display: 'inline', transform: sort.dir === 'desc' ? 'rotate(180deg)' : undefined }} />
                      ) : (
                        <ArrowUpDown size={12} style={{ display: 'inline', color: '#d1d5db' }} />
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
                      No requirements match these filters.
                    </td>
                  </tr>
                ) : (
                  visible.map((r, i) => (
                    <tr key={r.id} onClick={() => setDetailId(r.id)} className="hover:bg-gray-50" style={{ background: r.origin && !r.origin.seen ? '#f5faff' : undefined, boxShadow: r.origin && !r.origin.seen ? `inset 3px 0 0 ${T.ls500}` : undefined, cursor: 'pointer' }}>
                      <td style={{ ...td, paddingLeft: 20, minWidth: 170, fontWeight: 500, color: T.heading }}>
                        {r.name}
                        {r.origin && !r.origin.seen && (
                          <span style={{ display: 'inline-block', marginLeft: 8, padding: '1px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: T.ls50, border: `1px solid ${T.ls100}`, color: T.ls600, verticalAlign: 'middle' }}>New</span>
                        )}
                      </td>
                      <td style={td}>{r.company || <NotProvided />}</td>
                      <td style={td}><StatusBadge label={r.status} /></td>
                      <td style={td}><StatusBadge label={r.stage} /></td>
                      <td style={td}>{r.budget == null ? <NotProvided /> : money(r.budget)}</td>
                      <td style={{ ...td, paddingRight: 48 }} onClick={(e) => e.stopPropagation()}>{r.collection ? (
                          <CollectionPill req={r as MvpRequirement & { collection: NonNullable<MvpRequirement['collection']> }} onOpen={() => flow.view(r)} onAssess={() => flow.assess(r)} onAdd={() => flow.add(r)} onUpdate={() => flow.update(r)} />
                        ) : (
                          <button
                            onClick={() => flow.create(r)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, padding: '0 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, background: '#fff', color: T.ls500, border: `1px solid ${T.ls200}`, cursor: 'pointer', fontFamily: FONT, whiteSpace: 'nowrap' }}
                          >
                            Create Collection
                          </button>
                        )}</td>
                      <td style={td}>{fmtDate(r.lastUpdated)}</td>
                      <td style={{ ...td, textAlign: 'right', padding: '12px 12px 12px 0' }} onClick={(e) => e.stopPropagation()}>
                        <RowMenu hasCollection={!!r.collection} assessable onAction={(a) => handleAction(r, a)} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div style={{ flex: 1 }} />
            <Pager pageSize={pageSize} onPageSize={(n) => { setPageSize(n); setPage(1); }} page={current} totalPages={totalPages} onPage={setPage} start={start} count={visible.length} total={filtered.length} />
          </div>
        </div>}
        </div>
      </div>

      {flow.modals}
      <RequirementDetailsModal
        requirement={rows.find((r) => r.id === detailId) ?? null}
        isOpen={detailId !== null}
        onClose={() => setDetailId(null)}
        onSave={(u) => setRows((rs) => rs.map((r) => (r.id === u.id ? u : r)))}
        collectionActions={{ view: flow.view, assess: flow.assess, add: flow.add, update: flow.update }}
      />
      <NewRequirementModal existing={rows.map((r) => ({ name: r.name, company: r.company, city: r.city, capacity: r.details.capacity }))} isOpen={createOpen} onClose={() => { setCreateOpen(false); setFromLicense(''); }} onCreate={handleCreate} initialLicenseId={fromLicense || undefined} />
    </div>
  );
}
