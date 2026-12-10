// Team: who is working where this week (list first, map second) and colleagues' activity.
import React, { useState } from 'react';
import { ChevronDown, Clock, MapPin, Users } from 'lucide-react';
import { PageHead } from '../../marketplace/parts';
import { MapView } from '../../marketplace/MapView';
import { Avatar, Menu, useToast } from '../../marketplace/ui';
import { ACTIVITY, DATES, PEOPLE, TEAM_WEEK, rangeLabel, spaceById, venueOf } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

export default function TeamPage() {
  const { openCheckout, openListing } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<'week' | 'activity'>('week');
  const [feed, setFeed] = useState<'all' | 'following' | 'mine'>('all');
  const [hover, setHover] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);
  const days = Array.from(new Set(TEAM_WEEK.map(t => t.day)));
  const spaces = Array.from(new Set(TEAM_WEEK.map(t => t.spaceId))).map(id => spaceById(id)!);
  const items = ACTIVITY.filter(a => feed === 'all' || (feed === 'following' ? a.following : a.mine));

  return (
    <div className="mk-page">
      <PageHead title="Team" sub="Product design and the people you follow at Northwind Labs."
        actions={<label className="mk-switch mk-switch--inline"><input type="checkbox" className="ls-toggle" checked={visible} onChange={e => { setVisible(e.target.checked); toast({ tone: 'info', text: e.target.checked ? 'Your team can see where you work' : 'You are hidden from Team' }); }} /> Show me to my team</label>} />

      <div className="ls-tabs" role="tablist" aria-label="Team">
        <button type="button" role="tab" aria-selected={tab === 'week'} onClick={() => setTab('week')}>This week</button>
        <button type="button" role="tab" aria-selected={tab === 'activity'} onClick={() => setTab('activity')}>Activity</button>
      </div>

      {tab === 'week' ? (
        <div className="mk-teamview">
          <section className="mk-panel">
            <ul className="mk-teamlist">
              {days.map(day => (
                <li key={day}>
                  <p className="mk-teamlist__day">{day}</p>
                  <ul>
                    {TEAM_WEEK.filter(t => t.day === day).map(t => {
                      const p = PEOPLE.find(x => x.id === t.personId)!; const s = spaceById(t.spaceId)!;
                      return (
                        <li key={t.personId + day} className="mk-teamrow mk-teamrow--3" onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}>
                          <span className="ls-person"><Avatar initials={p.initials} /><span><b>{p.name}</b><span className="ls-meta mk-block">{p.team}</span></span></span>
                          <span className="mk-teamrow__where"><MapPin aria-hidden="true" /> <button type="button" className="mk-textbtn" onClick={() => openListing(s.id)}>{venueOf(s).name}</button></span>
                          <span className="mk-teamrow__time"><Clock aria-hidden="true" /> {rangeLabel(t.from, t.to)}</span>
                          <button type="button" className="ls-btn ls-btn--secondary ls-btn--sm" onClick={() => openCheckout(s.id, { from: t.from, to: t.to, date: DATES.find(d => d.label === day)?.value })}><Users aria-hidden="true" /> Join</button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
            <p className="ls-meta" style={{ marginTop: 16 }}>Only bookings people chose to share. Thursday and Monday have no one in yet.</p>
          </section>
          <section className="mk-teammap" aria-label="Where the team is working">
            <MapView spaces={spaces} activeId={hover} onHover={setHover} onSelect={openListing} label={(s) => venueOf(s).name.replace(/^The /, '').split(' ')[0]} />
          </section>
        </div>
      ) : (
        <section className="mk-panel">
          <div className="mk-cardhead">
            <h2 className="mk-h2">Recent activity</h2>
            <Menu label="Filter activity" triggerClass="ls-btn ls-btn--secondary ls-btn--sm" align="end"
              trigger={<>{feed === 'all' ? 'Everyone' : feed === 'following' ? 'People I follow' : 'Just me'} <ChevronDown /></>}
              items={[
                { label: 'Everyone', checked: feed === 'all', onSelect: () => setFeed('all') },
                { label: 'People I follow', checked: feed === 'following', onSelect: () => setFeed('following') },
                { label: 'Just me', checked: feed === 'mine', onSelect: () => setFeed('mine') },
              ]} />
          </div>
          {items.length === 0 ? (
            <div className="ls-empty"><p className="ls-small">No activity from you yet. Bookings you share show here.</p></div>
          ) : (
            <ul className="mk-feed">
              {items.map((a, i) => {
                const p = PEOPLE.find(x => x.id === a.personId)!; const s = spaceById(a.spaceId)!;
                return (
                  <li key={i}>
                    <Avatar initials={p.initials} />
                    <p><b>{p.name}</b> {a.text} <button type="button" className="mk-textbtn" onClick={() => openListing(s.id)}>{s.name} at {venueOf(s).name}</button></p>
                    <span className="ls-meta">{a.when}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
