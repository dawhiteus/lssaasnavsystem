// Small React versions of the v5.2 behaviours in tokens/components.js:
// native <dialog> modals and side sheets, menus with full keyboard, toasts, stars, placeholder photos.
import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Info, Star, X } from 'lucide-react';
import type { Scene } from './data';

/* ---------------- Dialog: modal or side sheet ---------------- */

interface DialogProps {
  open: boolean;
  onClose: () => void;
  kind?: 'modal' | 'sheet';
  size?: 'sm' | 'md' | 'lg';
  title: React.ReactNode;
  sub?: React.ReactNode;
  head?: React.ReactNode;     // extra content beside the title, e.g. a badge
  children: React.ReactNode;
  foot?: React.ReactNode;
  aside?: React.ReactNode;    // left side of the footer
  className?: string;
}

export function Dialog({ open, onClose, kind = 'modal', size = 'md', title, sub, head, children, foot, aside, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement;
      d.showModal();
      document.documentElement.classList.add('ls-locked');
      const first = d.querySelector<HTMLElement>('[data-autofocus]');
      if (first) first.focus();
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) {
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('ls-locked');
      const o = opener.current as HTMLElement | null;
      if (o && typeof o.focus === 'function' && document.contains(o)) o.focus();
      opener.current = null;
    }
  }, [open]);

  useEffect(() => () => {
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('ls-locked');
  }, []);

  const cls = kind === 'sheet'
    ? `ls-sheet${size === 'lg' ? ' ls-sheet--lg' : ''}`
    : `ls-modal${size === 'sm' ? ' ls-modal--sm' : size === 'lg' ? ' ls-modal--lg' : ''}`;

  return (
    <dialog
      ref={ref}
      className={`${cls} ${className ?? ''}`}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {open && (
        <>
          <div className="ls-modal__head">
            <div className="ls-modal__titles">
              <div className="ls-row">
                <h2 className="ls-modal__title" id={titleId}>{title}</h2>
                {head}
              </div>
              {sub && <p className="ls-modal__sub">{sub}</p>}
            </div>
            <button type="button" className="ls-btn ls-btn--ghost ls-btn--icon ls-modal__close" aria-label="Close" onClick={onClose}>
              <X />
            </button>
          </div>
          <div className="ls-modal__body">{children}</div>
          {(foot || aside) && (
            <div className="ls-modal__foot">
              {aside && <div className="ls-modal__aside">{aside}</div>}
              {foot}
            </div>
          )}
        </>
      )}
    </dialog>
  );
}

/* ---------------- Menu ---------------- */

export interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  checked?: boolean;
  divider?: boolean;
  heading?: boolean;
}

export function Menu({ label, trigger, items, align = 'start', triggerClass = 'ls-btn ls-btn--ghost ls-btn--icon ls-btn--sm', up = false }:
  { label: string; trigger: React.ReactNode; items: MenuItem[]; align?: 'start' | 'end'; triggerClass?: string; up?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const focusItem = (i: number) => {
    const els = wrap.current?.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemcheckbox"]');
    if (!els || !els.length) return;
    els[(i + els.length) % els.length].focus();
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    requestAnimationFrame(() => focusItem(0));
    return () => document.removeEventListener('mousedown', away);
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    const els = Array.from(wrap.current?.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemcheckbox"]') ?? []);
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusItem(0); }
    else if (e.key === 'End') { e.preventDefault(); focusItem(els.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); btn.current?.focus(); }
    else if (e.key === 'Tab') { setOpen(false); }
  };

  return (
    <span className="ls-menu-anchor" ref={wrap} onKeyDown={onKey}>
      <button
        ref={btn}
        type="button"
        className={triggerClass}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={triggerClass.includes('ls-btn--icon') ? label : undefined}
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
      >
        {trigger}
      </button>
      <div className={`ls-menu${align === 'end' ? ' ls-menu--end' : ''}${up ? ' ls-menu--up' : ''}`} role="menu" id={menuId} hidden={!open} aria-label={label}>
        {items.map((it, i) => {
          if (it.divider) return <hr key={i} />;
          if (it.heading) return <div key={i} className="ls-menu__label">{it.label}</div>;
          return (
            <button
              key={i}
              type="button"
              role={it.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={it.checked === undefined ? undefined : it.checked}
              tabIndex={-1}
              className={it.danger ? 'is-danger' : undefined}
              onClick={(e) => { e.stopPropagation(); setOpen(false); btn.current?.focus(); it.onSelect?.(); }}
            >
              {it.icon}{it.label}
            </button>
          );
        })}
      </div>
    </span>
  );
}

/* ---------------- Toasts ---------------- */

interface Toast { id: number; text: string; small?: string; tone: 'success' | 'info' | 'warning'; action?: { label: string; run: () => void }; }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastHost({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random();
    setList(l => [...l.slice(-2), { ...t, id }]);
    window.setTimeout(() => setList(l => l.filter(x => x.id !== id)), t.action ? 8000 : 5000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="ls-toasts" role="status" aria-live="polite">
        {list.map(t => (
          <div key={t.id} className={`ls-toast ls-toast--${t.tone}`}>
            {t.tone === 'success' ? <Check /> : <Info />}
            <div className="ls-toast__text">{t.text}{t.small && <small>{t.small}</small>}</div>
            {t.action && <button type="button" className="ls-toast__action" onClick={() => { t.action!.run(); setList(l => l.filter(x => x.id !== t.id)); }}>{t.action.label}</button>}
            <button type="button" className="ls-toast__x" aria-label="Dismiss" onClick={() => setList(l => l.filter(x => x.id !== t.id))}><X /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------- Small pieces ---------------- */

export function Rating({ value, count, compact = false }: { value: number; count?: number; compact?: boolean }) {
  return (
    <span className="mk-rating" aria-label={`Rated ${value.toFixed(1)} out of 5${count ? `, ${count} reviews` : ''}`}>
      <Star aria-hidden="true" />
      <b>{value.toFixed(1)}</b>
      {count !== undefined && !compact && <span>({count})</span>}
    </span>
  );
}

export function Stepper({ value, min = 1, max = 99, onChange, label }: { value: number; min?: number; max?: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="mk-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

export function Disclosure({ summary, children, defaultOpen = false }: { summary: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="mk-disclosure" open={defaultOpen}>
      <summary>{summary}<ChevronDown aria-hidden="true" /></summary>
      <div className="mk-disclosure__body">{children}</div>
    </details>
  );
}

/* Placeholder photo: a quiet drawing of the room type in the v5.2 palette.
   Stands in for listing photos until real ones are approved. */
const TONES = [
  { wall: '#E7EFF4', floor: '#B8D2E3', ink: '#4088B5', accent: '#A1DED2' },
  { wall: '#ECF8F6', floor: '#A1DED2', ink: '#2E7D72', accent: '#B8D2E3' },
  { wall: '#EEF2F5', floor: '#C5D0D7', ink: '#4E5D68', accent: '#A1DED2' },
  { wall: '#F3F8FB', floor: '#80B0CE', ink: '#00609C', accent: '#ECF8F6' },
];

export function Photo({ scene, tone = 0, label, className = '' }: { scene: Scene; tone?: number; label?: string; className?: string }) {
  const t = TONES[tone % TONES.length];
  return (
    <div className={`mk-photo ${className}`} role={label ? 'img' : undefined} aria-label={label} style={{ background: t.wall }}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect x="0" y="0" width="400" height="300" fill={t.wall} />
        {/* windows */}
        <g fill="#fff" opacity=".85">
          <rect x="40" y="36" width="88" height="110" rx="3" />
          <rect x="146" y="36" width="88" height="110" rx="3" />
          <rect x="252" y="36" width="88" height="110" rx="3" />
        </g>
        <g stroke={t.floor} strokeWidth="3" opacity=".7">
          <line x1="84" y1="36" x2="84" y2="146" /><line x1="190" y1="36" x2="190" y2="146" /><line x1="296" y1="36" x2="296" y2="146" />
        </g>
        <rect x="0" y="206" width="400" height="94" fill={t.floor} opacity=".55" />
        {scene === 'meeting' && (<g>
          <rect x="88" y="178" width="224" height="22" rx="11" fill={t.ink} />
          {[110, 160, 210, 260].map(x => <rect key={x} x={x} y="150" width="30" height="34" rx="8" fill={t.accent} />)}
          {[110, 160, 210, 260].map(x => <rect key={'b' + x} x={x} y="204" width="30" height="34" rx="8" fill={t.accent} opacity=".9" />)}
          <rect x="352" y="70" width="34" height="70" rx="3" fill={t.ink} opacity=".25" />
        </g>)}
        {scene === 'desks' && (<g>
          {[40, 150, 260].map(x => <g key={x}><rect x={x} y="180" width="96" height="10" rx="3" fill={t.ink} /><rect x={x + 30} y="150" width="36" height="26" rx="3" fill={t.ink} opacity=".5" /><rect x={x + 34} y="200" width="28" height="36" rx="8" fill={t.accent} /></g>)}
        </g>)}
        {scene === 'office' && (<g>
          <rect x="70" y="176" width="150" height="12" rx="3" fill={t.ink} />
          <rect x="120" y="144" width="48" height="30" rx="3" fill={t.ink} opacity=".5" />
          <rect x="128" y="196" width="34" height="42" rx="9" fill={t.accent} />
          <rect x="262" y="120" width="70" height="120" rx="4" fill={t.ink} opacity=".22" />
          <circle cx="352" cy="214" r="18" fill={t.accent} />
        </g>)}
        {scene === 'lounge' && (<g>
          <rect x="50" y="182" width="170" height="46" rx="16" fill={t.ink} />
          <rect x="50" y="166" width="170" height="26" rx="12" fill={t.ink} opacity=".7" />
          <circle cx="270" cy="210" r="22" fill={t.accent} />
          <rect x="300" y="176" width="60" height="62" rx="14" fill={t.accent} opacity=".9" />
          <rect x="250" y="140" width="6" height="60" fill={t.ink} opacity=".4" /><circle cx="253" cy="132" r="18" fill={t.accent} />
        </g>)}
        {scene === 'event' && (<g>
          <rect x="120" y="150" width="160" height="10" rx="3" fill={t.ink} opacity=".5" />
          {[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5].map(c => <rect key={`${r}-${c}`} x={70 + c * 46} y={182 + r * 30} width="26" height="20" rx="6" fill={r === 0 ? t.ink : t.accent} opacity={r === 0 ? .8 : 1} />))}
        </g>)}
        {scene === 'library' && (<g>
          {[30, 330].map(x => <g key={x}><rect x={x} y="60" width="44" height="180" fill={t.ink} opacity=".25" />{[80, 120, 160, 200].map(y => <rect key={y} x={x} y={y} width="44" height="4" fill={t.ink} opacity=".5" />)}</g>)}
          <rect x="110" y="182" width="180" height="12" rx="4" fill={t.ink} />
          {[130, 185, 240].map(x => <rect key={x} x={x} y="200" width="30" height="36" rx="8" fill={t.accent} />)}
        </g>)}
      </svg>
    </div>
  );
}

export function Avatar({ initials, size }: { initials: string; size?: number }) {
  return <span className="ls-avatar" style={size ? { width: size, height: size } : undefined} aria-hidden="true">{initials}</span>;
}
