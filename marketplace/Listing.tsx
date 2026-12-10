// Listing detail, shared by the side sheet on search and the full listing page.
// Place first, one booking panel, availability beside it, other spaces at the venue straight after.
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock, ExternalLink, Heart, MapPin, MessageSquare, Share2, Users, Zap } from 'lucide-react';
import { Dialog, Photo, Rating, Stepper, useToast } from './ui';
import { MapView } from './MapView';
import {
  DATES, REVIEWS, SPACES, TYPE_LABEL, bookingCost, dateLabel, hourLabel, money, priceLabel, spaceById, venueOf,
  type Space,
} from './data';
import { useStore } from './store';

export function Availability({ space, from, to, onPick }: { space: Space; from: number; to: number; onPick?: (h: number) => void }) {
  const hours = Array.from({ length: space.openTo - space.openFrom }, (_, i) => space.openFrom + i);
  return (
    <div className="mk-avail">
      <div className="mk-avail__row" role="list" aria-label="Hours">
        {hours.map(h => {
          const taken = space.booked.includes(h);
          const sel = h >= from && h < to;
          return (
            <button key={h} type="button" role="listitem" disabled={taken || !onPick}
              className={`mk-avail__h${taken ? ' is-taken' : ''}${sel && !taken ? ' is-sel' : ''}`}
              aria-label={`${hourLabel(h)} ${taken ? 'booked' : 'free'}`}
              onClick={() => onPick?.(h)}>
              <span>{hourLabel(h).replace(' ', ' ')}</span>
            </button>
          );
        })}
      </div>
      <div className="mk-avail__key ls-meta"><i className="k-free" /> Free <i className="k-sel" /> Your time <i className="k-taken" /> Booked</div>
    </div>
  );
}

export function BookingPanel({ space, compact = false }: { space: Space; compact?: boolean }) {
  const { search, openCheckout, left } = useStore();
  const [date, setDate] = useState(search.date);
  const [from, setFrom] = useState(Math.max(space.openFrom, search.from));
  const [to, setTo] = useState(Math.min(space.openTo, Math.max(Math.max(space.openFrom, search.from) + 1, search.to)));
  const [people, setPeople] = useState(Math.min(space.capacity, search.people));
  const total = bookingCost(space, from, to);
  const hours = Array.from({ length: space.openTo - space.openFrom + 1 }, (_, i) => space.openFrom + i);
  const clash = space.unit === 'hour' && space.booked.some(h => h >= from && h < to);
  const monthly = space.unit === 'month';

  return (
    <div className={`mk-bookpanel${compact ? ' is-compact' : ''}`}>
      <p className="mk-bookpanel__price"><b>{space.price === 0 ? 'Free' : money(space.price)}</b>{space.price > 0 && <span> /{space.unit}</span>}</p>
      <div className="mk-bookpanel__fields">
        <div className="ls-field">
          <label htmlFor={`bp-date-${space.id}`}>{monthly ? 'Start date' : 'Date'}</label>
          <select id={`bp-date-${space.id}`} className="ls-select" value={date} onChange={(e) => setDate(e.target.value)}>
            {DATES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
        {space.unit === 'hour' && (
          <div className="mk-bookpanel__two">
            <div className="ls-field">
              <label htmlFor={`bp-from-${space.id}`}>Start</label>
              <select id={`bp-from-${space.id}`} className="ls-select" value={from} onChange={(e) => { const f = +e.target.value; setFrom(f); if (to <= f) setTo(f + 1); }}>
                {hours.slice(0, -1).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </select>
            </div>
            <div className="ls-field">
              <label htmlFor={`bp-to-${space.id}`}>End</label>
              <select id={`bp-to-${space.id}`} className="ls-select" value={to} onChange={(e) => setTo(+e.target.value)}>
                {hours.filter(h => h > from).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </select>
            </div>
          </div>
        )}
        {space.capacity > 1 && (
          <div className="ls-field">
            <label>People</label>
            <Stepper value={people} max={space.capacity} onChange={setPeople} label="People" />
          </div>
        )}
      </div>
      {clash && <p className="mk-bookpanel__warn">Part of this time is booked. Try another time.</p>}
      <button type="button" className="ls-btn ls-btn--primary mk-full" disabled={clash}
        onClick={() => openCheckout(space.id, { date, from, to, people })}>
        {monthly ? 'Request this space' : space.instant ? 'Book' : 'Request to book'}
      </button>
      <dl className="ls-kv">
        <dt>Total</dt><dd>{money(total)}</dd>
        {!monthly && <><dt>Budget left this month</dt><dd>{money(left)}</dd></>}
      </dl>
      <p className="ls-meta mk-bookpanel__note">{space.instant ? <><Zap aria-hidden="true" /> Booked straight away</> : <><Clock aria-hidden="true" /> Host confirms within 1 business day</>}</p>
    </div>
  );
}

/* The body of a listing. `inSheet` trims spacing and moves booking into the footer. */
export function ListingContent({ space, inSheet = false }: { space: Space; inSheet?: boolean }) {
  const { search, openListing, isSaved, toggleSaved } = useStore();
  const toast = useToast();
  const venue = venueOf(space);
  const others = SPACES.filter(s => s.venueId === venue.id && s.id !== space.id);
  const reviews = REVIEWS.filter(r => venueOf(spaceById(r.spaceId)!).id === venue.id);
  const [from, setFrom] = useState(Math.max(space.openFrom, search.from));
  const [to, setTo] = useState(Math.max(from + 1, Math.min(space.openTo, search.to)));
  const saved = isSaved(space.id);

  // Click a free hour: outside the range extends it, inside starts a new one-hour range.
  const pick = (h: number) => {
    if (h < from) { if (!space.booked.some(b => b >= h && b < from)) setFrom(h); else { setFrom(h); setTo(h + 1); } return; }
    if (h >= to) { if (!space.booked.some(b => b >= to && b <= h)) setTo(h + 1); else { setFrom(h); setTo(h + 1); } return; }
    setFrom(h); setTo(h + 1);
  };

  return (
    <div className={`mk-listing${inSheet ? ' is-sheet' : ''}`}>
      <div className="mk-gallery">
        <Photo scene={space.scene} tone={space.tone} label={`${space.name} at ${venue.name}`} className="mk-gallery__main" />
        <Photo scene={space.scene === 'meeting' ? 'lounge' : 'meeting'} tone={(space.tone + 1) % 4} className="mk-gallery__a" />
        <Photo scene="lounge" tone={(space.tone + 2) % 4} className="mk-gallery__b" />
      </div>

      <div className="mk-listing__facts">
        <Rating value={space.rating} count={space.reviews} />
        <span><Users aria-hidden="true" /> Up to {space.capacity}</span>
        <span>{TYPE_LABEL[space.type]}</span>
        {space.instant ? <span className="ls-badge ls-badge--info"><Zap aria-hidden="true" style={{ width: 12, height: 12 }} /> Instant book</span> : <span className="ls-badge">Request to book</span>}
        {venue.pro && <span className="ls-badge ls-badge--stage"><BadgeCheck aria-hidden="true" style={{ width: 12, height: 12 }} /> PRO</span>}
      </div>

      <div className="mk-listing__actions">
        <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" aria-pressed={saved} onClick={() => { toggleSaved(space.id); toast({ tone: 'success', text: saved ? 'Removed from Saved' : 'Saved to Collections' }); }}>
          <Heart fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
        </button>
        <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => toast({ tone: 'success', text: 'Link copied' })}><Share2 /> Share</button>
        <Link className="ls-btn ls-btn--ghost ls-btn--sm" to="/marketplace/messages"><MessageSquare /> Message host</Link>
      </div>

      <section className="mk-section">
        <h3 className="mk-h3">Availability, {dateLabel(search.date)}</h3>
        {space.unit === 'hour'
          ? <Availability space={space} from={from} to={to} onPick={pick} />
          : <p className="ls-small">{space.unit === 'day' ? `Open ${hourLabel(space.openFrom)} to ${hourLabel(space.openTo)}. Day passes are available every weekday.` : 'Available from Jan 4. Month to month, 30 days notice.'}</p>}
      </section>

      <section className="mk-section">
        <h3 className="mk-h3">About this space</h3>
        <p className="mk-prose">{space.description} {venue.about}</p>
      </section>

      <section className="mk-section">
        <h3 className="mk-h3">What is included</h3>
        <ul className="mk-amenities">
          {venue.amenities.map(a => <li key={a}>{a}</li>)}
        </ul>
      </section>

      {others.length > 0 && (
        <section className="mk-section">
          <h3 className="mk-h3">Other spaces at {venue.name}</h3>
          <ul className="mk-others">
            {others.map(o => (
              <li key={o.id}>
                <button type="button" onClick={() => openListing(o.id)}>
                  <Photo scene={o.scene} tone={o.tone} className="mk-others__img" />
                  <span className="mk-others__name">{o.name}</span>
                  <span className="mk-others__price">{priceLabel(o)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mk-section">
        <h3 className="mk-h3">Location</h3>
        <p className="mk-meta-line"><MapPin aria-hidden="true" /> {venue.address} · {venue.hood}</p>
        <div className="mk-minimap"><MapView spaces={[space]} activeId={space.id} focus={{ x: venue.x, y: venue.y }} static /></div>
        <p className="ls-meta">{venue.hours}. 6 minutes walk from the nearest train.</p>
      </section>

      <section className="mk-section">
        <h3 className="mk-h3">Host</h3>
        <div className="mk-host">
          <span className="ls-avatar">{venue.host.name.split(' ').map(p => p[0]).join('').slice(0, 2)}</span>
          <div><p className="ls-label" style={{ margin: 0 }}>{venue.host.name}</p><p className="ls-meta" style={{ margin: 0 }}>{venue.host.role} · {venue.host.replies}</p></div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="mk-section">
          <h3 className="mk-h3">Reviews <span className="mk-h3__sub">{venue.rating.toFixed(1)} from {venue.reviews}</span></h3>
          <ul className="mk-reviews">
            {reviews.map((r, i) => (
              <li key={i}>
                <div className="mk-reviews__head"><b>{r.name}</b><Rating value={r.rating} compact /><span className="ls-meta">{r.when}</span></div>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mk-section">
        <h3 className="mk-h3">Cancellation</h3>
        <p className="ls-small" style={{ margin: 0 }}>Free cancellation until 24 hours before the start. After that the full price is charged to {`Northwind Labs`}.</p>
      </section>
    </div>
  );
}

/* Side sheet over search results. Keeps your place; opens the full page on request. */
export function ListingSheet() {
  const { listingId, closeListing, openCheckout, search } = useStore();
  const space = listingId ? spaceById(listingId) : undefined;
  if (!space) return <Dialog open={false} onClose={closeListing} kind="sheet" title="">{null}</Dialog>;
  const venue = venueOf(space);
  const total = bookingCost(space, Math.max(space.openFrom, search.from), Math.min(space.openTo, search.to));
  return (
    <Dialog
      open={!!listingId}
      onClose={closeListing}
      kind="sheet"
      size="lg"
      title={<>{space.name} <span className="mk-title-at">at {venue.name}</span></>}
      sub={`${venue.address} · ${venue.hood}`}
      aside={<><b className="mk-sheet-price">{priceLabel(space)}</b><span className="mk-hide-sm">· {money(total)} for your search</span></>}
      foot={<>
        <Link className="ls-btn ls-btn--secondary" to={`/marketplace/search/space/${space.id}`} onClick={closeListing}><ExternalLink /> Full page</Link>
        <button type="button" className="ls-btn ls-btn--primary" data-autofocus onClick={() => openCheckout(space.id)}>{space.unit === 'month' ? 'Request' : space.instant ? 'Book' : 'Request to book'}</button>
      </>}
    >
      <ListingContent key={space.id} space={space} inSheet />
    </Dialog>
  );
}
