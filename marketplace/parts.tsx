import React from 'react';
import { Heart, Zap } from 'lucide-react';
import { Photo, Rating, useToast } from './ui';
import { priceLabel, venueOf, type Space } from './data';
import { useStore } from './store';

/* Listing card: one title, one meta line, one price line. Opens the side sheet. */
export function ResultCard({ space, active, onHover, onOpen, footer }: {
  space: Space; active?: boolean; onHover?: (id: string | null) => void; onOpen?: () => void; footer?: React.ReactNode;
}) {
  const { openListing, isSaved, toggleSaved } = useStore();
  const toast = useToast();
  const v = venueOf(space);
  const saved = isSaved(space.id);
  return (
    <article
      className={`ls-listing mk-card${active ? ' is-active' : ''}`}
      data-space={space.id}
      onMouseEnter={() => onHover?.(space.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="mk-card__media">
        <Photo scene={space.scene} tone={space.tone} />
        {space.instant
          ? <span className="ls-badge mk-card__badge"><Zap aria-hidden="true" style={{ width: 12, height: 12 }} /> Instant book</span>
          : <span className="ls-badge mk-card__badge">Request to book</span>}
        <button type="button" className={`mk-heart${saved ? ' is-on' : ''}`} aria-pressed={saved} aria-label={saved ? `Remove ${space.name} at ${v.name} from Saved` : `Save ${space.name} at ${v.name}`}
          onClick={(e) => { e.stopPropagation(); toggleSaved(space.id); toast({ tone: 'success', text: saved ? 'Removed from Saved' : 'Saved to Collections', action: saved ? undefined : { label: 'Undo', run: () => toggleSaved(space.id) } }); }}>
          <Heart fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="ls-listing__body mk-card__body">
        <h3 className="ls-listing__title mk-card__title">
          <button type="button" className="mk-card__link" onClick={() => (onOpen ? onOpen() : openListing(space.id))}
            onFocus={() => onHover?.(space.id)} onBlur={() => onHover?.(null)}>
            {space.name}
          </button>
        </h3>
        <p className="mk-card__meta">{v.name} · {v.hood}</p>
        <div className="mk-card__foot">
          <span className="mk-card__price">{priceLabel(space)}</span>
          <Rating value={space.rating} count={space.reviews} />
        </div>
        {footer}
      </div>
    </article>
  );
}

export function PageHead({ title, sub, actions, eyebrow }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <header className="mk-pagehead">
      <div>
        {eyebrow && <p className="ls-eyebrow">{eyebrow}</p>}
        <h1 className="ls-app-title">{title}</h1>
        {sub && <p className="mk-pagehead__sub">{sub}</p>}
      </div>
      {actions && <div className="mk-pagehead__actions">{actions}</div>}
    </header>
  );
}
