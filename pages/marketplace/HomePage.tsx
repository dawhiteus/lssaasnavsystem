// Member home: the search leads; next booking and budget beside it; a short "near the office" row;
// the team only when someone is in. No empty "No coworker activity" boxes.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { SearchBar } from '../../marketplace/SearchBar';
import { ResultCard, PageHead } from '../../marketplace/parts';
import { Avatar, Photo } from '../../marketplace/ui';
import { COMPANY, DATES, MEMBER, PEOPLE, SPACES, TEAM_WEEK, money, rangeLabel, spaceById, venueOf } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

const NEAR = ['hl-pass', 'at-m6', 'fd-m4', 'lk-pass'];

export default function HomePage() {
  const { bookings, spent, budget, left, openListing, openCheckout } = useStore();
  const next = bookings
    .filter(b => (b.status === 'Confirmed' || b.status === 'Requested') && b.date >= '2026-12-10')
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const nextSpace = next ? spaceById(next.spaceId) : undefined;
  const pct = Math.min(100, (spent / budget) * 100);
  const days = Array.from(new Set(TEAM_WEEK.map(t => t.day)));

  return (
    <div className="mk-page">
      <PageHead title={`Good morning, ${MEMBER.first}`} sub="Thursday, Dec 10 · Find somewhere to work or meet, paid for by Northwind Labs." />

      <section className="mk-panel mk-homesearch" aria-label="Find a space">
        <h2 className="mk-h2">Find a space</h2>
        <SearchBar goTo="/marketplace/search" />
        <div className="mk-quicktypes">
          <span className="ls-meta">Popular:</span>
          <Link className="ls-chip" to="/marketplace/search?type=desk">Day passes</Link>
          <Link className="ls-chip" to="/marketplace/search?type=meeting">Meeting rooms</Link>
          <Link className="ls-chip" to="/marketplace/search?type=event">Team days</Link>
          <Link className="ls-chip" to="/marketplace/search?where=Mid%20Market">Near the office</Link>
        </div>
      </section>

      <div className="mk-homegrid">
        <section className="mk-panel" aria-labelledby="next-h">
          <div className="mk-cardhead"><h2 className="mk-h2" id="next-h">Your next booking</h2><Link to="/marketplace/reservations">All reservations</Link></div>
          {next && nextSpace ? (
            <div className="mk-next">
              <Photo scene={nextSpace.scene} tone={nextSpace.tone} className="mk-next__img" />
              <div className="mk-next__body">
                <p className="mk-next__when"><Calendar aria-hidden="true" /> {next.dateLabel} · {rangeLabel(next.from, next.to)}</p>
                <p className="mk-next__name">{nextSpace.name} at {venueOf(nextSpace).name}</p>
                <p className="mk-meta-line"><MapPin aria-hidden="true" /> {venueOf(nextSpace).address}</p>
                <div className="mk-next__actions">
                  <span className={`ls-badge ${next.status === 'Confirmed' ? 'ls-badge--success' : 'ls-badge--warning'} ls-badge--dot`}>{next.status}</span>
                  <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => openListing(nextSpace.id)}>Details</button>
                  <Link className="ls-btn ls-btn--ghost ls-btn--sm" to="/marketplace/messages">Message host</Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="ls-empty" style={{ padding: 24 }}>
              <p className="ls-small">Nothing booked yet.</p>
              <Link className="ls-btn ls-btn--secondary ls-btn--sm" to="/marketplace/search">Find a space</Link>
            </div>
          )}
        </section>

        <section className="mk-panel" aria-labelledby="budget-h">
          <div className="mk-cardhead"><h2 className="mk-h2" id="budget-h">Budget this month</h2></div>
          <p className="mk-budgetfig"><b>{money(left)}</b> left of {money(budget)}</p>
          <div className="ls-meter" aria-hidden="true" style={{ marginTop: 12 }}><i style={{ width: `${pct}%` }} /></div>
          <p className="ls-meta" style={{ marginTop: 10 }}>{money(spent)} used in December. Resets on Jan 1. Bookings over budget go to {COMPANY.approver} for approval.</p>
        </section>
      </div>

      <section aria-labelledby="near-h">
        <div className="mk-cardhead"><h2 className="mk-h2" id="near-h">Near the office</h2><Link to="/marketplace/search?where=Mid%20Market">See all <ArrowRight aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: -2 }} /></Link></div>
        <div className="mk-row">
          {NEAR.map(id => <ResultCard key={id} space={SPACES.find(s => s.id === id)!} />)}
        </div>
      </section>

      <section className="mk-panel" aria-labelledby="team-h">
        <div className="mk-cardhead"><h2 className="mk-h2" id="team-h">Your team this week</h2><Link to="/marketplace/team">Team</Link></div>
        <ul className="mk-teamlist">
          {days.map(day => (
            <li key={day}>
              <p className="mk-teamlist__day">{day}</p>
              <ul>
                {TEAM_WEEK.filter(t => t.day === day).map(t => {
                  const p = PEOPLE.find(x => x.id === t.personId)!;
                  const s = spaceById(t.spaceId)!;
                  return (
                    <li key={t.personId + t.day} className="mk-teamrow">
                      <span className="ls-person"><Avatar initials={p.initials} /><span><b>{p.name}</b><span className="ls-meta mk-block">{p.team}</span></span></span>
                      <span className="mk-teamrow__where"><MapPin aria-hidden="true" /> {venueOf(s).name}</span>
                      <span className="mk-teamrow__time"><Clock aria-hidden="true" /> {rangeLabel(t.from, t.to)}</span>
                      <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => openCheckout(s.id, { from: t.from, to: t.to, date: DATES.find(d => d.label === day)?.value })}>
                        <Users aria-hidden="true" /> Join
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
