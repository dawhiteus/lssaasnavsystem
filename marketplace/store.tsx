// Prototype state for the member experience: bookings, collections, messages,
// the current search, and the two overlays any page can open (listing sheet and checkout).
import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  COMPANY, INITIAL_BOOKINGS, INITIAL_COLLECTIONS, INITIAL_THREADS,
  type Booking, type Collection, type SpaceType, type Thread,
} from './data';

export interface Search {
  where: string;
  date: string;
  from: number;
  to: number;
  people: number;
  type: 'all' | SpaceType;
}

export interface Filters {
  instant: boolean;
  withinBudget: boolean;
  pro: boolean;
  free: boolean;
  maxPrice: number;       // per hour equivalent; 0 = any
  minCapacity: number;
  amenities: string[];
  hoods: string[];
}

export const EMPTY_FILTERS: Filters = { instant: false, withinBudget: false, pro: false, free: false, maxPrice: 0, minCapacity: 0, amenities: [], hoods: [] };

export interface CheckoutPreset { date?: string; from?: number; to?: number; people?: number; }

interface Store {
  search: Search; setSearch: (s: Partial<Search>) => void;
  filters: Filters; setFilters: (f: Filters) => void;
  bookings: Booking[]; addBooking: (b: Booking) => void; cancelBooking: (id: string) => void;
  collections: Collection[]; toggleSaved: (spaceId: string) => void; isSaved: (spaceId: string) => boolean;
  addToCollection: (cid: string, spaceId: string) => void; createCollection: (name: string, spaceId?: string) => string;
  renameCollection: (cid: string, name: string) => void; deleteCollection: (cid: string) => void;
  removeFromCollection: (cid: string, spaceId: string) => void;
  threads: Thread[]; sendMessage: (tid: string, text: string) => void; markRead: (tid: string) => void;
  spent: number; budget: number; left: number;
  listingId: string | null; openListing: (id: string) => void; closeListing: () => void;
  checkout: { spaceId: string; preset: CheckoutPreset } | null; openCheckout: (spaceId: string, preset?: CheckoutPreset) => void; closeCheckout: () => void;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside MarketplaceProvider');
  return s;
};

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [search, setSearchState] = useState<Search>({ where: 'San Francisco', date: '2026-12-11', from: 9, to: 17, people: 1, type: 'all' });
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [collections, setCollections] = useState<Collection[]>(INITIAL_COLLECTIONS);
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS);
  const [listingId, setListingId] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<Store['checkout']>(null);

  const spent = useMemo(() => COMPANY.spentBefore + bookings
    .filter(b => b.date.startsWith('2026-12') && (b.status === 'Confirmed' || b.status === 'Requested'))
    .reduce((a, b) => a + b.total, 0), [bookings]);

  const value: Store = {
    search, setSearch: (s) => setSearchState(prev => ({ ...prev, ...s })),
    filters, setFilters,
    bookings,
    addBooking: (b) => setBookings(prev => [b, ...prev]),
    cancelBooking: (id) => setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'Cancelled' } : b)),
    collections,
    isSaved: (sid) => collections.some(c => c.id === 'c-saved' && c.spaceIds.includes(sid)),
    toggleSaved: (sid) => setCollections(prev => prev.map(c => c.id !== 'c-saved' ? c
      : { ...c, spaceIds: c.spaceIds.includes(sid) ? c.spaceIds.filter(x => x !== sid) : [sid, ...c.spaceIds] })),
    addToCollection: (cid, sid) => setCollections(prev => prev.map(c => c.id === cid && !c.spaceIds.includes(sid) ? { ...c, spaceIds: [...c.spaceIds, sid] } : c)),
    removeFromCollection: (cid, sid) => setCollections(prev => prev.map(c => c.id === cid ? { ...c, spaceIds: c.spaceIds.filter(x => x !== sid) } : c)),
    createCollection: (name, sid) => {
      const id = 'c-' + Date.now();
      setCollections(prev => [...prev, { id, name, spaceIds: sid ? [sid] : [], shared: [], note: 'Only you' }]);
      return id;
    },
    renameCollection: (cid, name) => setCollections(prev => prev.map(c => c.id === cid ? { ...c, name } : c)),
    deleteCollection: (cid) => setCollections(prev => prev.filter(c => c.id !== cid)),
    threads,
    sendMessage: (tid, text) => setThreads(prev => prev.map(t => t.id === tid ? { ...t, messages: [...t.messages, { from: 'me', text, at: 'Just now' }] } : t)),
    markRead: (tid) => setThreads(prev => prev.map(t => t.id === tid ? { ...t, unread: false } : t)),
    spent, budget: COMPANY.budget, left: Math.max(0, COMPANY.budget - spent),
    listingId, openListing: (id) => setListingId(id), closeListing: () => setListingId(null),
    checkout, openCheckout: (spaceId, preset = {}) => setCheckout({ spaceId, preset }), closeCheckout: () => setCheckout(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
