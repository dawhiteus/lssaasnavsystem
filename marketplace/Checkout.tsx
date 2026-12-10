// One-step checkout in the v5.2 modal (640). Details, price and budget on one screen;
// sharing comes after booking. Escape, the close button and the scrim all close it.
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarPlus, CheckCircle2, Clock, Info, MapPin, Users } from 'lucide-react';
import { Dialog, Disclosure, Photo, Stepper, useToast } from './ui';
import {
  COMPANY, DATES, bookingCost, dateLabel, hourLabel, money, priceLabel, rangeLabel, spaceById, venueOf,
  TYPE_LABEL, type Booking,
} from './data';
import { useStore } from './store';

export function Checkout() {
  const { checkout, closeCheckout, search, left, budget, spent, addBooking, closeListing } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const space = checkout ? spaceById(checkout.spaceId) : undefined;

  const [date, setDate] = useState(search.date);
  const [from, setFrom] = useState(9);
  const [to, setTo] = useState(17);
  const [people, setPeople] = useState(1);
  const [note, setNote] = useState('');
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);
  const [shared, setShared] = useState(false);

  // Reset the form each time it opens.
  useEffect(() => {
    if (!checkout || !space) return;
    const p = checkout.preset;
    const f = Math.max(space.openFrom, p.from ?? search.from);
    const t = Math.min(space.openTo, p.to ?? search.to);
    setDate(p.date ?? search.date);
    setFrom(space.unit === 'hour' ? f : space.openFrom);
    setTo(space.unit === 'hour' ? Math.max(f + 1, t) : space.openTo);
    setPeople(Math.min(space.capacity, p.people ?? search.people));
    setNote(''); setVisible(false); setDone(null); setShared(false);
  }, [checkout]);

  const hours = useMemo(() => space ? Array.from({ length: space.openTo - space.openFrom + 1 }, (_, i) => space.openFrom + i) : [], [space]);
  if (!space) return <Dialog open={false} onClose={closeCheckout} title="">{null}</Dialog>;

  const venue = venueOf(space);
  const total = bookingCost(space, from, to);
  const clash = space.unit === 'hour' && space.booked.some(h => h >= from && h < to);
  const monthly = space.unit === 'month';
  const overBudget = !monthly && total > left;
  const needsApproval = overBudget || monthly;
  const isRequest = !space.instant;
  const afterLeft = Math.max(0, left - total);
  const fill = Math.min(100, ((spent + (monthly ? 0 : total)) / budget) * 100);

  const submit = () => {
    const b: Booking = {
      id: 'b-' + Math.floor(Math.random() * 900 + 400), spaceId: space.id, date, dateLabel: dateLabel(date),
      from, to, people, total, status: needsApproval || isRequest ? 'Requested' : 'Confirmed', visible, note,
    };
    addBooking(b);
    setDone(b);
  };

  const primaryLabel = monthly ? 'Send request' : overBudget ? 'Send for approval' : isRequest ? 'Request to book' : `Book for ${money(total)}`;

  if (done) {
    const confirmed = done.status === 'Confirmed';
    return (
      <Dialog open onClose={closeCheckout} title={confirmed ? 'You are booked' : 'Request sent'}
        sub={`${space.name} at ${venue.name}`}
        foot={<>
          <button type="button" className="ls-btn ls-btn--secondary" onClick={() => { closeCheckout(); closeListing(); navigate('/marketplace/reservations'); }}>View reservations</button>
          <button type="button" className="ls-btn ls-btn--primary" data-autofocus onClick={closeCheckout}>Done</button>
        </>}>
        <div className="mk-confirm">
          <div className="mk-confirm__icon"><CheckCircle2 /></div>
          <p className="mk-confirm__lead">
            {confirmed
              ? `${dateLabel(date)}, ${space.unit === 'hour' ? rangeLabel(from, to) : 'all day'}. A confirmation is on its way to your email.`
              : monthly
                ? `${COMPANY.approver} approves monthly spaces. You will hear back within one business day.`
                : overBudget
                  ? `This is over your monthly budget, so it has gone to ${COMPANY.approver} for approval.`
                  : `${venue.host.name} confirms requests within one business day.`}
          </p>
          <dl className="ls-kv mk-kv-left">
            <dt>Where</dt><dd>{venue.address}</dd>
            <dt>When</dt><dd>{dateLabel(date)}{space.unit === 'hour' ? `, ${rangeLabel(from, to)}` : ''}</dd>
            <dt>People</dt><dd>{people}</dd>
            <dt>Total</dt><dd>{money(total)}{total > 0 ? ` · paid by ${COMPANY.name}` : ''}</dd>
          </dl>
          <div className="mk-confirm__actions">
            <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => toast({ tone: 'success', text: 'Added to your calendar', small: `${dateLabel(date)}, ${space.unit === 'hour' ? rangeLabel(from, to) : 'all day'}` })}>
              <CalendarPlus /> Add to calendar
            </button>
            <label className="mk-switch">
              <input type="checkbox" className="ls-toggle" checked={shared} onChange={(e) => { setShared(e.target.checked); if (e.target.checked) toast({ tone: 'info', text: 'Your team can see this booking', small: 'It shows on Team for this week' }); }} />
              Show this booking to my team
            </label>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={!!checkout}
      onClose={closeCheckout}
      title={isRequest || monthly ? 'Request this space' : 'Book this space'}
      sub={`${space.name} at ${venue.name}`}
      aside={<><Info aria-hidden="true" style={{ width: 16, height: 16 }} /> Free cancellation until 24 hours before</>}
      foot={<>
        <button type="button" className="ls-btn ls-btn--secondary" onClick={closeCheckout}>Cancel</button>
        <button type="button" className="ls-btn ls-btn--primary" disabled={clash} onClick={submit}>{primaryLabel}</button>
      </>}
    >
      <div className="mk-co">
        <div className="mk-co__space">
          <Photo scene={space.scene} tone={space.tone} className="mk-co__thumb" />
          <div>
            <p className="mk-co__name">{space.name}</p>
            <p className="mk-meta-line"><MapPin aria-hidden="true" /> {venue.name}, {venue.hood}</p>
            <p className="mk-meta-line"><Users aria-hidden="true" /> Up to {space.capacity} · {priceLabel(space)}</p>
          </div>
        </div>

        <div className="mk-co__grid">
          <div className="ls-field">
            <label htmlFor="co-date">{monthly ? 'Start date' : 'Date'}</label>
            <select id="co-date" className="ls-select" value={date} onChange={(e) => setDate(e.target.value)} data-autofocus>
              {DATES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
          {space.unit === 'hour' ? (<>
            <div className="ls-field">
              <label htmlFor="co-from">Start</label>
              <select id="co-from" className="ls-select" value={from} onChange={(e) => { const f = +e.target.value; setFrom(f); if (to <= f) setTo(f + 1); }}>
                {hours.slice(0, -1).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </select>
            </div>
            <div className="ls-field">
              <label htmlFor="co-to">End</label>
              <select id="co-to" className="ls-select" value={to} onChange={(e) => setTo(+e.target.value)}>
                {hours.filter(h => h > from).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </select>
            </div>
          </>) : (
            <div className="ls-field mk-co__wide2">
              <label>{monthly ? 'Term' : 'Hours'}</label>
              <p className="mk-static"><Clock aria-hidden="true" /> {monthly ? 'Month to month, 30 days notice' : `All day, ${rangeLabel(space.openFrom, space.openTo)}`}</p>
            </div>
          )}
          <div className="ls-field">
            <label id="co-people">People</label>
            <Stepper value={people} max={space.capacity} onChange={setPeople} label="People" />
          </div>
        </div>

        {clash && (
          <div className="ls-inline-alert" role="alert"><AlertTriangle /> Part of this time is already booked. Pick another start or end time.</div>
        )}

        <Disclosure summary="Add a note for the host">
          <textarea className="ls-input" aria-label="Note for the host" placeholder="For example, we need a screen with HDMI" value={note} onChange={(e) => setNote(e.target.value)} />
        </Disclosure>

        <div className="mk-co__price">
          <dl className="ls-kv">
            <dt>{space.unit === 'hour' ? `${money(space.price)} × ${Math.max(1, to - from)} hours` : monthly ? 'First month' : 'Day pass'}</dt>
            <dd>{money(total)}</dd>
            <dt>Service fee</dt><dd>Included</dd>
            <dt className="mk-total">Total</dt><dd className="mk-total">{money(total)}</dd>
          </dl>
          {!monthly && (
            <div className="mk-budget">
              <div className="mk-budget__row">
                <span>Paid by {COMPANY.name}</span>
                <span>{overBudget ? `${money(total - left)} over your budget` : `${money(afterLeft)} of ${money(budget)} left after this`}</span>
              </div>
              <div className={`ls-meter${overBudget ? ' ls-meter--warning' : ''}`} aria-hidden="true"><i style={{ width: `${fill}%` }} /></div>
            </div>
          )}
        </div>

        {(overBudget || monthly) && (
          <div className="ls-alert ls-alert--warning">
            <AlertTriangle />
            <div>
              <strong>{monthly ? 'Monthly spaces need approval' : 'Over your monthly budget'}</strong><br />
              {monthly ? `${COMPANY.approver} approves monthly spaces. Nothing is charged until it is approved.` : `This goes to ${COMPANY.approver} for approval before it is booked.`}
            </div>
          </div>
        )}

        <label className="mk-switch">
          <input type="checkbox" className="ls-toggle" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
          <span>Show this booking to my team<small>Colleagues see where you are working, not what you booked.</small></span>
        </label>
      </div>
    </Dialog>
  );
}

export const typeLabel = TYPE_LABEL;
