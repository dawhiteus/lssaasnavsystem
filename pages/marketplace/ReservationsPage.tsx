// Reservations: what is next first, then past bookings as a one-line-per-row table, each with a real row menu.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Clock, Eye, FileText, MapPin, MessageSquare, MoreHorizontal, Pencil, RotateCcw, Star, XCircle } from 'lucide-react';
import { PageHead } from '../../marketplace/parts';
import { Dialog, Menu, Photo, useToast } from '../../marketplace/ui';
import { money, rangeLabel, spaceById, venueOf, type Booking } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

const BADGE: Record<Booking['status'], string> = {
  Confirmed: 'ls-badge--success', Requested: 'ls-badge--warning', Completed: '', Cancelled: 'ls-badge--danger',
};

export default function ReservationsPage() {
  const { bookings, cancelBooking, openListing, openCheckout } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [rated, setRated] = useState(0);
  const [details, setDetails] = useState<Booking | null>(null);

  const upcoming = bookings.filter(b => (b.status === 'Confirmed' || b.status === 'Requested') && b.date >= '2026-12-10').sort((a, b) => a.date.localeCompare(b.date));
  const past = bookings.filter(b => b.status === 'Completed').sort((a, b) => b.date.localeCompare(a.date));
  const cancelled = bookings.filter(b => b.status === 'Cancelled');
  const lastPast = past[0];
  const toCancel = bookings.find(b => b.id === cancelId);

  const rowMenu = (b: Booking) => {
    const s = spaceById(b.spaceId)!;
    const live = b.status === 'Confirmed' || b.status === 'Requested';
    return (
      <Menu label={`Actions for ${s.name}`} trigger={<MoreHorizontal />} align="end" items={[
        { label: 'View details', icon: <Eye />, onSelect: () => setDetails(b) },
        ...(live ? [
          { label: 'Add to calendar', icon: <CalendarPlus />, onSelect: () => toast({ tone: 'success', text: 'Added to your calendar' }) },
          { label: 'Change time', icon: <Pencil />, onSelect: () => openCheckout(s.id, { date: b.date, from: b.from, to: b.to, people: b.people }) },
        ] : [
          { label: 'Book again', icon: <RotateCcw />, onSelect: () => openCheckout(s.id, { from: b.from, to: b.to, people: b.people }) },
          { label: 'Download receipt', icon: <FileText />, onSelect: () => toast({ tone: 'info', text: 'Receipt is ready', small: 'In the prototype nothing is downloaded' }) },
        ]),
        { label: 'Message host', icon: <MessageSquare />, onSelect: () => toast({ tone: 'info', text: 'Opens Messages with the host' }) },
        ...(live ? [{ divider: true, label: '' }, { label: 'Cancel booking', icon: <XCircle />, danger: true, onSelect: () => setCancelId(b.id) }] : []),
      ]} />
    );
  };

  return (
    <div className="mk-page">
      <PageHead title="Reservations" sub="Bookings paid by Northwind Labs. Free cancellation until 24 hours before."
        actions={<Link className="ls-btn ls-btn--blue" to="/marketplace/search">Find a space</Link>} />

      <div className="ls-tabs" role="tablist" aria-label="Reservations">
        {([['upcoming', `Upcoming (${upcoming.length})`], ['past', `Past (${past.length})`], ['cancelled', `Cancelled (${cancelled.length})`]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'upcoming' && (
        upcoming.length === 0 ? (
          <div className="ls-empty mk-empty">
            <div className="ls-icon-tile"><Clock /></div>
            <p className="ls-label">Nothing booked</p>
            <p className="ls-small">Your next booking shows here.</p>
            <Link className="ls-btn ls-btn--secondary" to="/marketplace/search">Find a space</Link>
          </div>
        ) : (
          <ul className="mk-upcoming">
            {upcoming.map(b => {
              const s = spaceById(b.spaceId)!; const v = venueOf(s);
              const [dow, rest] = b.dateLabel.split(', ');
              return (
                <li key={b.id} className="mk-panel mk-upc">
                  <div className="mk-upc__date" aria-hidden="true"><span>{dow}</span><b>{rest.split(' ')[1]}</b><span>{rest.split(' ')[0]}</span></div>
                  <Photo scene={s.scene} tone={s.tone} className="mk-upc__img" />
                  <div className="mk-upc__body">
                    <p className="mk-upc__name">{s.name} at {v.name}</p>
                    <p className="mk-meta-line"><Clock aria-hidden="true" /> {b.dateLabel} · {s.unit === 'hour' ? rangeLabel(b.from, b.to) : 'All day'} · {b.people} {b.people === 1 ? 'person' : 'people'}</p>
                    <p className="mk-meta-line"><MapPin aria-hidden="true" /> {v.address}</p>
                  </div>
                  <div className="mk-upc__side">
                    <span className={`ls-badge ls-badge--dot ${BADGE[b.status]}`}>{b.status === 'Requested' ? 'Waiting for approval' : b.status}</span>
                    <span className="mk-upc__cost">{money(b.total)}</span>
                    <div className="mk-upc__actions">
                      <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => openListing(s.id)}>View space</button>
                      {rowMenu(b)}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      )}

      {tab === 'past' && (<>
        {lastPast && rated === 0 && (
          <div className="mk-panel mk-rate">
            <p><b>How was {spaceById(lastPast.spaceId)!.name} at {venueOf(spaceById(lastPast.spaceId)!).name}?</b><span className="ls-meta mk-block">{lastPast.dateLabel}</span></p>
            <div className="mk-stars" role="radiogroup" aria-label="Rate it">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" role="radio" aria-checked={false} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => { setRated(n); toast({ tone: 'success', text: 'Thanks for rating', small: 'Your rating helps colleagues choose' }); }}><Star /></button>
              ))}
            </div>
          </div>
        )}
        <BookingTable rows={past} menu={rowMenu} />
      </>)}

      {tab === 'cancelled' && <BookingTable rows={cancelled} menu={rowMenu} />}

      <Dialog open={!!toCancel} onClose={() => setCancelId(null)} size="sm" title="Cancel this booking?"
        foot={<>
          <button type="button" className="ls-btn ls-btn--secondary" onClick={() => setCancelId(null)} data-autofocus>Keep it</button>
          <button type="button" className="ls-btn ls-btn--danger" onClick={() => { cancelBooking(cancelId!); setCancelId(null); toast({ tone: 'success', text: 'Booking cancelled', small: 'No charge. The host has been told.' }); }}>Cancel booking</button>
        </>}>
        {toCancel && <p className="ls-small">{spaceById(toCancel.spaceId)!.name} at {venueOf(spaceById(toCancel.spaceId)!).name}, {toCancel.dateLabel}. It is more than 24 hours away, so there is no charge.</p>}
      </Dialog>

      <Dialog open={!!details} onClose={() => setDetails(null)} title="Reservation details" sub={details ? `Booking ${details.id.toUpperCase()}` : ''}
        foot={<button type="button" className="ls-btn ls-btn--primary" onClick={() => setDetails(null)}>Close</button>}>
        {details && (() => {
          const s = spaceById(details.spaceId)!; const v = venueOf(s);
          return (
            <div className="mk-co">
              <div className="mk-co__space">
                <Photo scene={s.scene} tone={s.tone} className="mk-co__thumb" />
                <div><p className="mk-co__name">{s.name}</p><p className="mk-meta-line">{v.name} · {v.hood}</p></div>
              </div>
              <dl className="ls-kv mk-kv-left">
                <dt>Status</dt><dd><span className={`ls-badge ls-badge--dot ${BADGE[details.status]}`}>{details.status}</span></dd>
                <dt>When</dt><dd>{details.dateLabel}, {s.unit === 'hour' ? rangeLabel(details.from, details.to) : 'all day'}</dd>
                <dt>Where</dt><dd>{v.address}</dd>
                <dt>People</dt><dd>{details.people}</dd>
                <dt>Cost</dt><dd>{money(details.total)}</dd>
                <dt>Visible to team</dt><dd>{details.visible ? 'Yes' : 'No'}</dd>
                <dt>Host</dt><dd>{v.host.name}</dd>
                <dt>Getting in</dt><dd>Show this booking at reception</dd>
              </dl>
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
}

function BookingTable({ rows, menu }: { rows: Booking[]; menu: (b: Booking) => React.ReactNode }) {
  if (!rows.length) return <div className="ls-empty mk-empty"><p className="ls-small">Nothing here yet.</p></div>;
  return (
    <div className="ls-table-wrap mk-tablewrap">
      <table className="ls-table">
        <thead><tr><th>Date</th><th>Space</th><th>Venue</th><th>Time</th><th className="is-num">Cost</th><th>Status</th><th><span className="mk-sr">Actions</span></th></tr></thead>
        <tbody>
          {rows.map(b => {
            const s = spaceById(b.spaceId)!; const v = venueOf(s);
            return (
              <tr key={b.id}>
                <td>{b.dateLabel}</td>
                <td><strong>{s.name}</strong></td>
                <td className="is-truncate">{v.name}</td>
                <td>{s.unit === 'hour' ? rangeLabel(b.from, b.to) : 'All day'}</td>
                <td className="is-num">{money(b.total)}</td>
                <td><span className={`ls-status ${b.status === 'Cancelled' ? 'ls-status--danger' : ''}`}>{b.status}</span></td>
                <td style={{ width: 48 }}>{menu(b)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
