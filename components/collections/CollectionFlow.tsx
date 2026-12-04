// The Collection experience, shared by Transaction Manager (Requirements) and License Administrator (License Tracker).
// A collection always belongs to a requirement; both pages use these same pieces, so creating, viewing,
// assessing, adding a space and updating behave identically wherever they start.
import React, { useEffect, useRef, useState } from 'react';
import { MapPin, DollarSign, Users, ArrowRight, Bot, Plus, RefreshCw } from 'lucide-react';
import { toast } from '../ui/toast';
import { capacityBand, realCollectionFor } from '../data/collectionAgent';
import { CreateCollectionModal, type CollectionOutcome } from '../CreateCollectionModal';
import { AssessCollectionModal } from '../AssessCollectionModal';
import { quickStatus, addSpace, applyUpdate, shortlistCount, ensureBasis, assess as assessReq } from '../data/assessmentAgent';
import { UpdateCollectionModal } from '../UpdateCollectionModal';
import { AddSpaceModal } from '../AddSpaceModal';
import { CURRENT_USER_EMAIL, type MvpRequirement } from '../data/mvpRequirements';
import type { setRequirements } from '../data/requirementsStore';

const FONT = 'Inter, sans-serif';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** After a modal closes the cursor may rest on another row's pill; hold hover popovers briefly so the user isn't dropped into the wrong collection. */
let pillHoverBlockedUntil = 0;
export const holdPillHover = () => { pillHoverBlockedUntil = Date.now() + 700; };

export function CollectionPill({ req, onOpen, onAssess, onAdd, onUpdate }: { req: MvpRequirement & { collection: NonNullable<MvpRequirement['collection']> }; onOpen: () => void; onAssess: () => void; onAdd: () => void; onUpdate: () => void }) {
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
export function withRealCollectionUrl(r: MvpRequirement): MvpRequirement {
  const real = r.collection ? realCollectionFor(r.details.location || r.city) : undefined;
  if (r.collection && real && r.collection.name === real.name && r.collection.url !== real.url) {
    return { ...r, collection: { ...r.collection, url: real.url } };
  }
  return r;
}


export type CollectionFlow = ReturnType<typeof useCollectionFlow>;

/** State, actions and modals for the collection experience. `create` accepts a requirement that is not stored yet;
 *  it is saved together with its collection when creation completes, and dropped if the user cancels. */
export function useCollectionFlow(rows: MvpRequirement[], setRows: typeof setRequirements) {
  const [collectionFor, setCollectionFor] = useState<MvpRequirement | null>(null);
  const [assessForId, setAssessForId] = useState<string | null>(null);
  const [addForId, setAddForId] = useState<string | null>(null);
  const [updateForId, setUpdateForId] = useState<string | null>(null);
  useEffect(() => { rows.forEach(ensureBasis); }, [rows]);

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
          setRows((rs) => (rs.some((r) => r.id === req.id) ? rs : [req, ...rs]).map((r) => r.id !== req.id ? r : {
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


  const removeCollection = (req: MvpRequirement) => {
    setRows((rs) => rs.map((r) => (r.id === req.id ? { ...r, collection: null } : r)));
    toast.success(`Collection for "${req.name}" removed.`);
  };

  const modals = (
    <>
        <CreateCollectionModal
          requirement={collectionFor}
          onClose={() => setCollectionFor(null)}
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
    </>
  );

  return {
    create: (r: MvpRequirement) => setCollectionFor(r),
    view: openCollection,
    assess: (r: MvpRequirement) => setAssessForId(r.id),
    add: (r: MvpRequirement) => setAddForId(r.id),
    update: (r: MvpRequirement) => setUpdateForId(r.id),
    remove: removeCollection,
    modals,
  };
}
