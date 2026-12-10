// Help: your booking rules up front, short answers, and a way to reach a person.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, Phone, Search } from 'lucide-react';
import { PageHead } from '../../marketplace/parts';
import { Disclosure, useToast } from '../../marketplace/ui';
import { COMPANY, money } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

const FAQ: [string, string][] = [
  ['Where can I book?', 'Anywhere on LiquidSpace. Spaces Northwind Labs prefers show first, and PRO venues are checked for quality and service.'],
  ['Who pays?', `${COMPANY.name} pays for bookings within your budget. You never enter a card for work bookings.`],
  ['What happens if I go over budget?', `You can still book. Anything over ${money(COMPANY.budget)} in a month goes to ${COMPANY.approver} for approval first.`],
  ['What is the difference between Book and Request to book?', 'Book confirms straight away. Request to book asks the host, who replies within one business day. Nothing is charged until they confirm.'],
  ['How do I cancel?', 'Open Reservations, use the menu on the booking and choose Cancel booking. Cancelling more than 24 hours before the start is free.'],
  ['Can my team see my bookings?', 'Only if you choose. Each booking has a switch for showing it to your team, and you can hide yourself from Team in Settings.'],
  ['How do I get in on the day?', 'Show your booking at reception. Some venues send a door code by text in the morning.'],
];

export default function HelpPage() {
  const { left, budget } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const shown = FAQ.filter(([a, b]) => (a + b).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="mk-page">
      <PageHead title="Help" sub="How booking works at Northwind Labs, and how to reach us." />
      <div className="mk-two">
        <div className="mk-panel">
          <div className="mk-inputicon" style={{ marginBottom: 8 }}>
            <Search aria-hidden="true" />
            <input className="ls-input" aria-label="Search help" placeholder="Search help" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          {shown.length === 0 ? <p className="ls-small" style={{ padding: '16px 0' }}>No answers match. Try other words, or message support.</p>
            : shown.map(([a, b], i) => <Disclosure key={a} summary={a} defaultOpen={i === 0 && !q}><p>{b}</p></Disclosure>)}
        </div>
        <aside className="mk-helpside">
          <section className="mk-panel">
            <h2 className="mk-h2">Your booking rules</h2>
            <dl className="ls-kv">
              <dt>Monthly budget</dt><dd>{money(budget)}</dd>
              <dt>Left in December</dt><dd>{money(left)}</dd>
              <dt>Over budget</dt><dd>Approval by {COMPANY.approver}</dd>
              <dt>Monthly spaces</dt><dd>Always need approval</dd>
              <dt>Free cancellation</dt><dd>Up to 24 hours before</dd>
            </dl>
          </section>
          <section className="mk-panel">
            <h2 className="mk-h2">Talk to a person</h2>
            <p className="ls-small" style={{ marginTop: 6 }}>Weekdays, 6 AM to 6 PM Pacific.</p>
            <div className="mk-contact">
              <Link className="ls-btn ls-btn--secondary ls-btn--sm" to="/marketplace/messages"><MessageSquare /> Message support</Link>
              <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm" onClick={() => toast({ tone: 'info', text: 'support@liquidspace.example' })}><Mail /> Email</button>
              <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm" onClick={() => toast({ tone: 'info', text: '1 800 555 0199' })}><Phone /> Call</button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
