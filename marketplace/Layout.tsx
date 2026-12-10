// Wraps every Marketplace page: v5.2 scope (.ls, comfortable density), shared state,
// toasts, the listing sheet and checkout, and a phone top bar (the demo sidebar hides on phones).
import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Calendar, CircleHelp, Heart, Home, Menu as MenuIcon, MessageSquare, Search, Settings, Users } from 'lucide-react';
import './v5/liquidspace.css';
import './v5/components.css';
import './marketplace.css';
import { MarketplaceProvider } from './store';
import { Dialog, ToastHost } from './ui';
import { ListingSheet } from './Listing';
import { Checkout } from './Checkout';

export const MK_NAV = [
  { to: '/marketplace/home', label: 'Home', icon: Home },
  { to: '/marketplace/search', label: 'Search & Browse', icon: Search },
  { to: '/marketplace/collections', label: 'Collections', icon: Heart },
  { to: '/marketplace/reservations', label: 'Reservations', icon: Calendar },
  { to: '/marketplace/team', label: 'Team', icon: Users },
  { to: '/marketplace/messages', label: 'Messages', icon: MessageSquare },
  { to: '/marketplace/settings', label: 'Settings', icon: Settings },
  { to: '/marketplace/help', label: 'Help', icon: CircleHelp },
];

function PhoneBar() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const here = MK_NAV.find(n => loc.pathname.startsWith(n.to))?.label ?? 'Marketplace';
  return (
    <div className="mk-phonebar">
      <span className="mk-phonebar__brand"><span className="mk-logo" aria-hidden="true">L</span>{here}</span>
      <button type="button" className="ls-btn ls-btn--ghost ls-btn--icon" aria-label="Open menu" onClick={() => setOpen(true)}><MenuIcon /></button>
      <Dialog open={open} onClose={() => setOpen(false)} kind="sheet" title="Marketplace" sub="Northwind Labs">
        <nav className="ls-sidenav mk-phonenav" aria-label="Marketplace">
          {MK_NAV.map(n => (
            <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} aria-current={loc.pathname.startsWith(n.to) ? 'page' : undefined}>
              <n.icon aria-hidden="true" /> {n.label}
            </NavLink>
          ))}
        </nav>
      </Dialog>
    </div>
  );
}

export default function MarketplaceLayout() {
  return (
    <MarketplaceProvider>
      <div className="ls ls-comfortable mk-root">
        <ToastHost>
          <PhoneBar />
          <Outlet />
          <ListingSheet />
          <Checkout />
        </ToastHost>
      </div>
    </MarketplaceProvider>
  );
}
