// The one search: where, when, how many. Same fields on Home and on Search & Browse.
import React, { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search as SearchIcon } from 'lucide-react';
import { DATES, HOODS, hourLabel } from './data';
import { useStore } from './store';
import { Stepper } from './ui';

const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i);

export function SearchBar({ compact = false, goTo }: { compact?: boolean; goTo?: string }) {
  const { search, setSearch } = useStore();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(search);
  const list = useId();
  useEffect(() => setDraft(search), [search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch({ where: draft.where, date: draft.date, from: draft.from, to: draft.to, people: draft.people });
    if (goTo) navigate(goTo);
  };

  return (
    <form className={`mk-searchbar${compact ? ' is-compact' : ''}`} onSubmit={submit} role="search" aria-label="Find a space">
      <div className="ls-field mk-sb-where">
        <label htmlFor={`${list}-w`}>Where</label>
        <div className="mk-inputicon">
          <MapPin aria-hidden="true" />
          <input id={`${list}-w`} className="ls-input" list={list} value={draft.where} placeholder="City, neighbourhood or address"
            onChange={e => setDraft({ ...draft, where: e.target.value })} />
          <datalist id={list}>
            <option value="San Francisco" />
            {HOODS.map(h => <option key={h} value={h} />)}
          </datalist>
        </div>
      </div>
      <div className="ls-field mk-sb-date">
        <label htmlFor={`${list}-d`}>Date</label>
        <select id={`${list}-d`} className="ls-select" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })}>
          {DATES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
      </div>
      <div className="ls-field mk-sb-time">
        <label htmlFor={`${list}-f`}>Time</label>
        <div className="mk-timepair">
          <select id={`${list}-f`} className="ls-select" aria-label="From" value={draft.from} onChange={e => { const f = +e.target.value; setDraft({ ...draft, from: f, to: Math.max(draft.to, f + 1) }); }}>
            {HOURS.slice(0, -1).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
          </select>
          <span aria-hidden="true">to</span>
          <select className="ls-select" aria-label="To" value={draft.to} onChange={e => setDraft({ ...draft, to: +e.target.value })}>
            {HOURS.filter(h => h > draft.from).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
          </select>
        </div>
      </div>
      <div className="ls-field mk-sb-people">
        <label>People</label>
        <Stepper value={draft.people} max={80} onChange={n => setDraft({ ...draft, people: n })} label="People" />
      </div>
      <button type="submit" className="ls-btn ls-btn--blue mk-sb-go"><SearchIcon /> Search</button>
    </form>
  );
}
