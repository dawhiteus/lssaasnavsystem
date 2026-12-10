// Full listing page: the same content as the side sheet, with the booking panel beside it.
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { BookingPanel, ListingContent } from '../../marketplace/Listing';
import { priceLabel, spaceById, venueOf } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

export default function SpacePage() {
  const { id } = useParams();
  const { openCheckout } = useStore();
  const space = id ? spaceById(id) : undefined;
  if (!space) {
    return (
      <div className="mk-page">
        <div className="ls-empty mk-empty">
          <p className="ls-label">This space is no longer listed</p>
          <Link className="ls-btn ls-btn--secondary" to="/marketplace/search">Back to search</Link>
        </div>
      </div>
    );
  }
  const venue = venueOf(space);
  return (
    <div className="mk-page mk-spacepage">
      <nav className="ls-crumbs" aria-label="Breadcrumb">
        <Link to="/marketplace/search">Search & Browse</Link><ChevronRight aria-hidden="true" style={{ width: 14, height: 14 }} />
        <span>{venue.hood}</span><ChevronRight aria-hidden="true" style={{ width: 14, height: 14 }} />
        <span aria-current="page">{venue.name}</span>
      </nav>
      <header className="mk-spacehead">
        <h1 className="ls-app-title">{space.name} <span className="mk-title-at">at {venue.name}</span></h1>
        <p className="mk-pagehead__sub">{venue.address} · {venue.kind}</p>
      </header>
      <div className="mk-two mk-spacepage__body">
        <div key={space.id}><ListingContent space={space} /></div>
        <aside className="mk-sticky"><BookingPanel key={space.id} space={space} /></aside>
      </div>
      <div className="mk-phonebook">
        <span><b>{priceLabel(space)}</b></span>
        <button type="button" className="ls-btn ls-btn--primary" onClick={() => openCheckout(space.id)}>{space.unit === 'month' ? 'Request' : space.instant ? 'Book' : 'Request to book'}</button>
      </div>
    </div>
  );
}
