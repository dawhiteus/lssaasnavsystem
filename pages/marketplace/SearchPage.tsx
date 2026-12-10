// Search & Browse: one search bar, results and map side by side, filters in a side sheet,
// listings open in a side sheet so the results stay where they are.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react';
import { ResultCard } from '../../marketplace/parts';
import { MapView } from '../../marketplace/MapView';
import { SearchBar } from '../../marketplace/SearchBar';
import { Dialog } from '../../marketplace/ui';
import { AMENITIES, HOODS, SPACES, TYPE_PLURAL, bookingCost, dateLabel, rangeLabel, venueOf, type Space, type SpaceType } from '../../marketplace/data';
import { EMPTY_FILTERS, useStore, type Filters, type Search } from '../../marketplace/store';

const OFFICE = { x: 585, y: 315 };
type Sort = 'recommended' | 'price' | 'rating' | 'distance';

export function applyFilters(spaces: Space[], s: Search, f: Filters, left: number): Space[] {
  const q = s.where.trim().toLowerCase();
  const cityWide = !q || q === 'san francisco' || q.includes('san francisco');
  return spaces.filter(sp => {
    const v = venueOf(sp);
    if (!cityWide && !(v.hood.toLowerCase().includes(q) || v.name.toLowerCase().includes(q))) return false;
    if (s.type !== 'all' && sp.type !== s.type) return false;
    if (sp.capacity < s.people) return false;
    if (f.instant && !sp.instant) return false;
    if (f.pro && !v.pro) return false;
    if (f.free && sp.price !== 0) return false;
    if (f.withinBudget && (sp.unit === 'month' || bookingCost(sp, s.from, s.to) > left)) return false;
    if (f.maxPrice && sp.unit === 'hour' && sp.price > f.maxPrice) return false;
    if (f.minCapacity && sp.capacity < f.minCapacity) return false;
    if (f.amenities.length && !f.amenities.every(a => v.amenities.includes(a))) return false;
    if (f.hoods.length && !f.hoods.includes(v.hood)) return false;
    return true;
  });
}

export const filterCount = (f: Filters) =>
  [f.instant, f.withinBudget, f.pro, f.free, !!f.maxPrice, !!f.minCapacity].filter(Boolean).length + f.amenities.length + f.hoods.length;

function sortSpaces(list: Space[], sort: Sort): Space[] {
  const d = (s: Space) => { const v = venueOf(s); return Math.hypot(v.x - OFFICE.x, v.y - OFFICE.y); };
  const c = [...list];
  if (sort === 'price') c.sort((a, b) => a.price - b.price);
  else if (sort === 'rating') c.sort((a, b) => b.rating - a.rating);
  else if (sort === 'distance') c.sort((a, b) => d(a) - d(b));
  else c.sort((a, b) => (Number(venueOf(b).pro) - Number(venueOf(a).pro)) || (b.rating - a.rating));
  return c;
}

function FiltersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { filters, setFilters, search, left } = useStore();
  const [draft, setDraft] = useState<Filters>(filters);
  useEffect(() => { if (open) setDraft(filters); }, [open]);
  const count = applyFilters(SPACES, search, draft, left).length;
  const toggle = (k: 'amenities' | 'hoods', v: string) =>
    setDraft(d => ({ ...d, [k]: d[k].includes(v) ? d[k].filter(x => x !== v) : [...d[k], v] }));

  return (
    <Dialog open={open} onClose={onClose} kind="sheet" title="Filters" sub={`${count} ${count === 1 ? 'space matches' : 'spaces match'}`}
      aside={<button type="button" className="ls-btn ls-btn--ghost" onClick={() => setDraft(EMPTY_FILTERS)}>Clear all</button>}
      foot={<button type="button" className="ls-btn ls-btn--primary" disabled={count === 0} onClick={() => { setFilters(draft); onClose(); }}>
        {count === 0 ? 'No spaces match' : `Show ${count} ${count === 1 ? 'space' : 'spaces'}`}
      </button>}
    >
      <div className="ls-form-section">
        <h4>Booking</h4>
        <div className="mk-checks">
          <label className="mk-switch"><input type="checkbox" className="ls-toggle" checked={draft.instant} onChange={e => setDraft({ ...draft, instant: e.target.checked })} /><span>Instant book<small>Booked straight away, no wait for the host</small></span></label>
          <label className="mk-switch"><input type="checkbox" className="ls-toggle" checked={draft.withinBudget} onChange={e => setDraft({ ...draft, withinBudget: e.target.checked })} /><span>Within my budget<small>Fits the ${left} left this month for your times</small></span></label>
          <label className="mk-switch"><input type="checkbox" className="ls-toggle" checked={draft.pro} onChange={e => setDraft({ ...draft, pro: e.target.checked })} /><span>PRO venues<small>Checked by LiquidSpace for quality and service</small></span></label>
          <label className="mk-switch"><input type="checkbox" className="ls-toggle" checked={draft.free} onChange={e => setDraft({ ...draft, free: e.target.checked })} /><span>Free for members<small>Library and partner rooms at no cost</small></span></label>
        </div>
      </div>
      <div className="ls-form-section">
        <h4>Price and size</h4>
        <div className="ls-form-grid">
          <div className="ls-field">
            <label htmlFor="f-price">Hourly price up to</label>
            <select id="f-price" className="ls-select" value={draft.maxPrice} onChange={e => setDraft({ ...draft, maxPrice: +e.target.value })}>
              <option value={0}>Any price</option>
              {[50, 75, 100, 150, 250].map(p => <option key={p} value={p}>${p}</option>)}
            </select>
          </div>
          <div className="ls-field">
            <label htmlFor="f-cap">Room for at least</label>
            <select id="f-cap" className="ls-select" value={draft.minCapacity} onChange={e => setDraft({ ...draft, minCapacity: +e.target.value })}>
              <option value={0}>Any size</option>
              {[2, 4, 6, 10, 20].map(p => <option key={p} value={p}>{p} people</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="ls-form-section">
        <h4>Neighbourhood</h4>
        <div className="mk-chipwrap">
          {HOODS.map(h => <button key={h} type="button" className="ls-chip" aria-pressed={draft.hoods.includes(h)} onClick={() => toggle('hoods', h)}>{h}</button>)}
        </div>
      </div>
      <div className="ls-form-section">
        <h4>Amenities</h4>
        <div className="mk-checkgrid">
          {AMENITIES.map(a => (
            <label key={a} className="ls-check"><input type="checkbox" checked={draft.amenities.includes(a)} onChange={() => toggle('amenities', a)} /> {a}</label>
          ))}
        </div>
      </div>
    </Dialog>
  );
}

export default function SearchPage() {
  const { search, setSearch, filters, setFilters, left, openListing, listingId } = useStore();
  const [params] = useSearchParams();
  const [hover, setHover] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('recommended');
  const [showMap, setShowMap] = useState(true);
  const [phoneView, setPhoneView] = useState<'list' | 'map'>('list');
  const [shown, setShown] = useState(10);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Home page search hands over its fields in the URL.
  useEffect(() => {
    const t = params.get('type') as Search['type'] | null;
    const where = params.get('where');
    if (t || where) setSearch({ ...(t ? { type: t } : {}), ...(where ? { where } : {}) });
  }, []);

  const results = useMemo(() => sortSpaces(applyFilters(SPACES, search, filters, left), sort), [search, filters, left, sort]);
  const active = hover ?? listingId;
  const nf = filterCount(filters);

  const selectFromMap = (id: string) => {
    const el = listRef.current?.querySelector(`[data-space="${id}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    openListing(id);
  };

  const quick: { key: keyof Filters; label: string }[] = [
    { key: 'instant', label: 'Instant book' },
    { key: 'withinBudget', label: 'Within budget' },
    { key: 'pro', label: 'PRO' },
    { key: 'free', label: 'Free' },
  ];

  const where = search.where.trim() || 'San Francisco';
  const types: ('all' | SpaceType)[] = ['all', 'desk', 'meeting', 'office', 'event'];

  return (
    <div className={`mk-search${showMap ? '' : ' no-map'} is-${phoneView}`}>
      <div className="mk-search__top">
        <SearchBar compact />
        <div className="mk-toolbar">
          <div className="ls-segmented mk-types" role="group" aria-label="Space type">
            {types.map(t => (
              <button key={t} type="button" aria-pressed={search.type === t} onClick={() => setSearch({ type: t })}>
                {t === 'all' ? 'All' : TYPE_PLURAL[t]}
              </button>
            ))}
          </div>
          <div className="mk-chiprow" role="group" aria-label="Quick filters">
            {quick.map(q => (
              <button key={q.key} type="button" className="ls-chip" aria-pressed={!!filters[q.key]}
                onClick={() => setFilters({ ...filters, [q.key]: !filters[q.key] })}>{q.label}</button>
            ))}
            <button type="button" className="ls-chip mk-filters-btn" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
              <SlidersHorizontal aria-hidden="true" style={{ width: 16, height: 16 }} /> Filters{nf > 0 && <span className="mk-count">{nf}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className="mk-search__body">
        <div className="mk-results" ref={listRef}>
          <div className="mk-results__head">
            <p className="mk-results__count" aria-live="polite">
              <b>{results.length} {results.length === 1 ? 'space' : 'spaces'}</b> in {where} · {dateLabel(search.date)}, {rangeLabel(search.from, search.to)}
            </p>
            <div className="mk-results__tools">
              <label className="mk-sort"><span className="ls-meta">Sort</span>
                <select className="ls-select mk-select-sm" value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label="Sort results">
                  <option value="recommended">Recommended</option>
                  <option value="price">Price, low to high</option>
                  <option value="rating">Rating</option>
                  <option value="distance">Nearest the office</option>
                </select>
              </label>
              <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm mk-hide-phone" onClick={() => setShowMap(m => !m)} aria-pressed={showMap}>
                <MapIcon /> {showMap ? 'Hide map' : 'Show map'}
              </button>
            </div>
          </div>

          {nf > 0 && (
            <div className="mk-applied" aria-label="Filters applied">
              {quick.filter(q => filters[q.key]).map(q => (
                <button key={q.key} type="button" className="mk-applied__x" onClick={() => setFilters({ ...filters, [q.key]: false })}>{q.label} <X aria-label={`Remove ${q.label}`} /></button>
              ))}
              {filters.hoods.map(h => <button key={h} type="button" className="mk-applied__x" onClick={() => setFilters({ ...filters, hoods: filters.hoods.filter(x => x !== h) })}>{h} <X aria-label={`Remove ${h}`} /></button>)}
              {filters.amenities.map(a => <button key={a} type="button" className="mk-applied__x" onClick={() => setFilters({ ...filters, amenities: filters.amenities.filter(x => x !== a) })}>{a} <X aria-label={`Remove ${a}`} /></button>)}
              {!!filters.maxPrice && <button type="button" className="mk-applied__x" onClick={() => setFilters({ ...filters, maxPrice: 0 })}>Up to ${filters.maxPrice}/hour <X aria-label="Remove price" /></button>}
              {!!filters.minCapacity && <button type="button" className="mk-applied__x" onClick={() => setFilters({ ...filters, minCapacity: 0 })}>{filters.minCapacity}+ people <X aria-label="Remove size" /></button>}
              <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm" onClick={() => setFilters(EMPTY_FILTERS)}>Clear all</button>
            </div>
          )}

          {results.length === 0 ? (
            <div className="ls-empty mk-empty">
              <div className="ls-icon-tile"><SlidersHorizontal /></div>
              <p className="ls-label" style={{ margin: 0 }}>No spaces match all of these</p>
              <p className="ls-small" style={{ margin: 0 }}>Try fewer filters, another type or a wider area.</p>
              <button type="button" className="ls-btn ls-btn--secondary" onClick={() => { setFilters(EMPTY_FILTERS); setSearch({ type: 'all', where: 'San Francisco' }); }}>Clear filters</button>
            </div>
          ) : (
            <>
              <div className="mk-grid">
                {results.slice(0, shown).map(s => (
                  <ResultCard key={s.id} space={s} active={active === s.id} onHover={setHover} />
                ))}
              </div>
              {results.length > shown && (
                <div className="mk-more">
                  <p className="ls-meta">Showing {shown} of {results.length}</p>
                  <button type="button" className="ls-btn ls-btn--secondary" onClick={() => setShown(n => n + 10)}>Show more spaces</button>
                </div>
              )}
            </>
          )}
        </div>

        {showMap && (
          <div className="mk-mappane">
            <MapView spaces={results} activeId={active} onHover={setHover} onSelect={selectFromMap} />
          </div>
        )}
      </div>

      <button type="button" className="ls-btn ls-btn--primary mk-phone-toggle" onClick={() => setPhoneView(v => v === 'list' ? 'map' : 'list')}>
        {phoneView === 'list' ? <><MapIcon /> Map</> : <><List /> List</>}
      </button>

      <FiltersSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </div>
  );
}
