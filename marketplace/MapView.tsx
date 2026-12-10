// A drawn map of a made-up San Francisco for the prototype. Price pins sit on top as real buttons,
// so they can be tabbed to and highlight the matching card.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { VENUES, venueOf, type Space } from './data';

const BX = [Math.min(...VENUES.map(v => v.x)), Math.max(...VENUES.map(v => v.x))];
const BY = [Math.min(...VENUES.map(v => v.y)), Math.max(...VENUES.map(v => v.y))];

const W = 1000, H = 700;

const LABELS: [string, number, number][] = [
  ['NORTH BEACH', 610, 60], ['FINANCIAL DISTRICT', 745, 240], ['EMBARCADERO', 885, 300], ['SOMA', 700, 455],
  ['MID MARKET', 560, 285], ['HAYES VALLEY', 410, 405], ['MISSION', 510, 625], ['DOGPATCH', 830, 610], ['INNER SUNSET', 140, 520],
  ['GOLDEN GATE PARK', 210, 395],
];

interface Props {
  spaces: Space[];
  activeId?: string | null;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  focus?: { x: number; y: number };
  static?: boolean;
  label?: (s: Space) => string;
}

export function MapView({ spaces, activeId, onHover, onSelect, focus, static: isStatic, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 500 });
  const [zoom, setZoom] = useState(focus ? 2.2 : 1);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Fit the drawing to the box (cover), then zoom around the focus or the centre.
  const fit = focus
    ? Math.max(size.w / W, size.h / H)
    : Math.min(size.w / (BX[1] - BX[0] + 180), size.h / (BY[1] - BY[0] + 160));
  const base = fit * zoom;
  const cx = focus?.x ?? (BX[0] + BX[1]) / 2, cy = focus?.y ?? (BY[0] + BY[1]) / 2 + 10;
  const ox = size.w / 2 - cx * base;
  const oy = size.h / 2 - cy * base;
  const pos = (x: number, y: number) => ({ left: ox + x * base, top: oy + y * base });

  // Group spaces at the same venue into one pin showing the lowest price.
  const byVenue = new Map<string, Space[]>();
  spaces.forEach(s => { const k = s.venueId; byVenue.set(k, [...(byVenue.get(k) ?? []), s]); });

  return (
    <div className={`mk-map${isStatic ? ' is-static' : ''}`} ref={box}>
      <svg className="mk-map__svg" width={size.w} height={size.h} aria-hidden="true">
        <g transform={`translate(${ox} ${oy}) scale(${base})`}>
          <rect x="-400" y="-400" width={W + 800} height={H + 800} fill="#DCEAF2" />
          <path d="M0 40 L560 40 Q640 20 700 30 L860 70 Q930 120 940 220 L960 420 Q955 560 900 700 L0 700 Z" fill="#F7F9FA" />
          <path d="M60 340 L360 330 L370 450 L70 460 Z" fill="#E3F1EC" />
          <path d="M600 520 L660 510 L670 560 L610 570 Z" fill="#E3F1EC" />
          <path d="M470 120 L540 115 L545 170 L475 175 Z" fill="#E3F1EC" />
          <g stroke="#fff" strokeLinecap="round">
            <g strokeWidth="14">
              <path d="M520 40 L900 560" /><path d="M300 700 L860 120" /><path d="M0 300 L940 300" />
              <path d="M560 40 L560 700" /><path d="M0 500 L960 500" />
            </g>
            <g strokeWidth="6" opacity=".95">
              {Array.from({ length: 16 }, (_, i) => <path key={'v' + i} d={`M${60 * i + 20} 40 L${60 * i + 20} 700`} />)}
              {Array.from({ length: 11 }, (_, i) => <path key={'h' + i} d={`M0 ${60 * i + 70} L960 ${60 * i + 70}`} />)}
              {Array.from({ length: 8 }, (_, i) => <path key={'d' + i} d={`M${600 + i * 40} 300 L${880 + i * 10} ${560 + i * 10}`} />)}
            </g>
          </g>
          <path d="M60 340 L360 330 L370 450 L70 460 Z" fill="#E3F1EC" opacity=".85" />
          <g fill="#8796A0" fontFamily="DM Sans, sans-serif" fontWeight="600" fontSize="11" letterSpacing="1.4" textAnchor="middle">
            {LABELS.map(([t, x, y]) => <text key={t} x={x} y={y}>{t}</text>)}
          </g>
          <text x="960" y="120" fill="#80B0CE" fontFamily="DM Sans, sans-serif" fontSize="13" fontStyle="italic" textAnchor="end">San Francisco Bay</text>
        </g>
      </svg>

      {Array.from(byVenue.entries()).map(([vid, list]) => {
        const v = venueOf(list[0]);
        const p = pos(v.x, v.y);
        if (p.left < -40 || p.top < -20 || p.left > size.w + 40 || p.top > size.h + 20) return null;
        const cheapest = list.reduce((a, b) => (a.price <= b.price ? a : b));
        const active = list.some(s => s.id === activeId);
        const text = label ? label(cheapest) : cheapest.price === 0 ? 'Free' : '$' + cheapest.price.toLocaleString('en-US');
        if (isStatic) return <span key={vid} className="mk-pin is-active is-dot" style={p} aria-hidden="true" />;
        return (
          <button
            key={vid}
            type="button"
            className={`mk-pin${active ? ' is-active' : ''}`}
            style={p}
            aria-label={`${v.name}, from ${text}${list.length > 1 ? `, ${list.length} spaces` : ''}`}
            onMouseEnter={() => onHover?.(cheapest.id)}
            onMouseLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(cheapest.id)}
            onBlur={() => onHover?.(null)}
            onClick={() => onSelect?.(active && activeId ? activeId : cheapest.id)}
          >
            {text}{list.length > 1 && <small>+{list.length - 1}</small>}
          </button>
        );
      })}

      {!isStatic && (
        <div className="mk-map__zoom">
          <button type="button" aria-label="Zoom in" onClick={() => setZoom(z => Math.min(2.5, z + 0.3))}><Plus /></button>
          <button type="button" aria-label="Zoom out" onClick={() => setZoom(z => Math.max(0.8, z - 0.3))}><Minus /></button>
        </div>
      )}
    </div>
  );
}
