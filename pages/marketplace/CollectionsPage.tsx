// Collections: saved spaces and shortlists, with a list-and-map view for each.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Link2, MoreHorizontal, Pencil, Plus, Share2, Trash2, X } from 'lucide-react';
import { PageHead, ResultCard } from '../../marketplace/parts';
import { MapView } from '../../marketplace/MapView';
import { Avatar, Dialog, Menu, Photo, useToast } from '../../marketplace/ui';
import { PEOPLE, spaceById, type Collection } from '../../marketplace/data';
import { useStore } from '../../marketplace/store';

function NameDialog({ open, onClose, title, initial, cta, onSave }: { open: boolean; onClose: () => void; title: string; initial: string; cta: string; onSave: (n: string) => void }) {
  const [name, setName] = useState(initial);
  React.useEffect(() => { if (open) setName(initial); }, [open]);
  return (
    <Dialog open={open} onClose={onClose} size="sm" title={title}
      foot={<>
        <button type="button" className="ls-btn ls-btn--secondary" onClick={onClose}>Cancel</button>
        <button type="button" className="ls-btn ls-btn--primary" disabled={!name.trim()} onClick={() => { onSave(name.trim()); onClose(); }}>{cta}</button>
      </>}>
      <div className="ls-field">
        <label htmlFor="col-name">Name</label>
        <input id="col-name" className="ls-input" data-autofocus value={name} onChange={e => setName(e.target.value)} placeholder="For example, Q1 offsite options"
          onKeyDown={e => { if (e.key === 'Enter' && name.trim()) { onSave(name.trim()); onClose(); } }} />
      </div>
    </Dialog>
  );
}

function ShareDialog({ col, onClose }: { col: Collection | null; onClose: () => void }) {
  const toast = useToast();
  return (
    <Dialog open={!!col} onClose={onClose} title={`Share ${col?.name ?? ''}`} sub="People you share with can see and add spaces."
      foot={<>
        <button type="button" className="ls-btn ls-btn--secondary" onClick={() => toast({ tone: 'success', text: 'Link copied' })}><Link2 /> Copy link</button>
        <button type="button" className="ls-btn ls-btn--primary" onClick={() => { onClose(); toast({ tone: 'success', text: 'Shared', small: 'They will see it in their Collections' }); }}>Share</button>
      </>}>
      <div className="ls-field">
        <label htmlFor="share-who">Add people from Northwind Labs</label>
        <input id="share-who" className="ls-input" data-autofocus placeholder="Name or email" list="share-people" />
        <datalist id="share-people">{PEOPLE.map(p => <option key={p.id} value={p.name} />)}</datalist>
      </div>
      {col && col.shared.length > 0 && (
        <ul className="mk-sharelist">
          {col.shared.map(id => { const p = PEOPLE.find(x => x.id === id)!; return (
            <li key={id}><span className="ls-person"><Avatar initials={p.initials} /><span>{p.name}<span className="ls-meta mk-block">{p.team}</span></span></span><span className="ls-meta">Can edit</span></li>
          ); })}
        </ul>
      )}
    </Dialog>
  );
}

export function CollectionsPage() {
  const { collections, createCollection, renameCollection, deleteCollection } = useStore();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Collection | null>(null);
  const [sharing, setSharing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  return (
    <div className="mk-page">
      <PageHead title="Collections" sub="Spaces you have saved and shortlists you share with colleagues."
        actions={<button type="button" className="ls-btn ls-btn--primary" onClick={() => setCreating(true)}><Plus /> New collection</button>} />
      <div className="mk-colgrid">
        {collections.map(c => (
          <article key={c.id} className="mk-col">
            <Link to={`/marketplace/collections/${c.id}`} className="mk-col__cover" aria-label={`Open ${c.name}`}>
              {[0, 1, 2, 3].map(i => {
                const s = c.spaceIds[i] ? spaceById(c.spaceIds[i]) : undefined;
                return s ? <Photo key={i} scene={s.scene} tone={s.tone} /> : <span key={i} className="mk-col__blank" />;
              })}
            </Link>
            <div className="mk-col__body">
              <div>
                <h2 className="mk-col__name"><Link to={`/marketplace/collections/${c.id}`}>{c.name}</Link></h2>
                <p className="ls-meta mk-col__meta">{c.spaceIds.length} {c.spaceIds.length === 1 ? 'space' : 'spaces'} · {c.shared.length ? `Shared with ${c.shared.length}` : 'Only you'}</p>
              </div>
              <div className="mk-col__side">
                {c.shared.length > 0 && <span className="mk-avatars">{c.shared.map(id => <Avatar key={id} initials={PEOPLE.find(p => p.id === id)!.initials} />)}</span>}
                {c.id !== 'c-saved' && (
                  <Menu label={`Actions for ${c.name}`} trigger={<MoreHorizontal />} align="end" items={[
                    { label: 'Share', icon: <Share2 />, onSelect: () => setSharing(c) },
                    { label: 'Rename', icon: <Pencil />, onSelect: () => setRenaming(c) },
                    { divider: true, label: '' },
                    { label: 'Delete', icon: <Trash2 />, danger: true, onSelect: () => setDeleting(c) },
                  ]} />
                )}
              </div>
            </div>
          </article>
        ))}
        <button type="button" className="mk-col mk-col--new" onClick={() => setCreating(true)}>
          <span className="ls-icon-tile"><Plus /></span>
          <span className="ls-label">New collection</span>
          <span className="ls-meta">Group spaces for a trip, a team day or an offsite</span>
        </button>
      </div>

      <NameDialog open={creating} onClose={() => setCreating(false)} title="New collection" initial="" cta="Create" onSave={(n) => { createCollection(n); toast({ tone: 'success', text: `${n} created` }); }} />
      <NameDialog open={!!renaming} onClose={() => setRenaming(null)} title="Rename collection" initial={renaming?.name ?? ''} cta="Save" onSave={(n) => { renameCollection(renaming!.id, n); toast({ tone: 'success', text: 'Renamed' }); }} />
      <ShareDialog col={sharing} onClose={() => setSharing(null)} />
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} size="sm" title={`Delete ${deleting?.name ?? ''}?`}
        foot={<>
          <button type="button" className="ls-btn ls-btn--secondary" data-autofocus onClick={() => setDeleting(null)}>Keep it</button>
          <button type="button" className="ls-btn ls-btn--danger" onClick={() => { deleteCollection(deleting!.id); setDeleting(null); toast({ tone: 'success', text: 'Collection deleted' }); }}>Delete</button>
        </>}>
        <p className="ls-small">The spaces stay on LiquidSpace. People you shared it with lose access.</p>
      </Dialog>
    </div>
  );
}

export function CollectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { collections, removeFromCollection } = useStore();
  const toast = useToast();
  const [hover, setHover] = useState<string | null>(null);
  const [sharing, setSharing] = useState<Collection | null>(null);
  const col = collections.find(c => c.id === id);
  if (!col) return <div className="mk-page"><div className="ls-empty mk-empty"><p className="ls-label">This collection was deleted</p><Link className="ls-btn ls-btn--secondary" to="/marketplace/collections">All collections</Link></div></div>;
  const spaces = col.spaceIds.map(spaceById).filter(Boolean) as NonNullable<ReturnType<typeof spaceById>>[];

  return (
    <div className="mk-page">
      <button type="button" className="ls-btn ls-btn--ghost ls-btn--sm mk-back" onClick={() => navigate('/marketplace/collections')}><ChevronLeft /> Collections</button>
      <PageHead title={col.name} sub={`${spaces.length} ${spaces.length === 1 ? 'space' : 'spaces'} · ${col.note}`}
        actions={<>
          <button type="button" className="ls-btn ls-btn--secondary" onClick={() => setSharing(col)}><Share2 /> Share</button>
          <Link className="ls-btn ls-btn--blue" to="/marketplace/search">Add spaces</Link>
        </>} />
      {spaces.length === 0 ? (
        <div className="ls-empty mk-empty">
          <div className="ls-icon-tile"><Plus /></div>
          <p className="ls-label">No spaces yet</p>
          <p className="ls-small">Use the heart on any space, or add from search.</p>
          <Link className="ls-btn ls-btn--secondary" to="/marketplace/search">Find spaces</Link>
        </div>
      ) : (
        <div className="mk-colview">
          <div className="mk-colview__list">
            {spaces.map(s => (
              <ResultCard key={s.id} space={s} active={hover === s.id} onHover={setHover}
                footer={<button type="button" className="ls-btn ls-btn--ghost ls-btn--sm mk-card__remove" onClick={() => { removeFromCollection(col.id, s.id); toast({ tone: 'success', text: 'Removed from collection' }); }}><X /> Remove</button>} />
            ))}
          </div>
          <div className="mk-colview__map"><MapView spaces={spaces} activeId={hover} onHover={setHover} /></div>
        </div>
      )}
      <ShareDialog col={sharing} onClose={() => setSharing(null)} />
    </div>
  );
}
