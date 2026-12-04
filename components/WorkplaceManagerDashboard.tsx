import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, CartesianGrid, PieChart, Pie, ReferenceLine,
} from 'recharts';
import { Star, ArrowUpRight, ArrowDownRight, Minus, Search, LayoutDashboard, ArrowRight } from 'lucide-react';
import { T, Card, Section, CardHead, Badge, FilterButton, btn, th, td, Bar as Progress, axisTick, tooltipStyle, NUM, FONT } from './wm/ds';
import { PageHeader } from './PageHeader';
import USActivityHeatmap from './USActivityHeatmap';
import rawMetros from './data/teltech-metros.json';
import { DataAssistant } from './DataAssistant';
import { MONTHLY_RES } from './data/teltechActivity';

// ─── Palette ──────────────────────────────────────────────────────────────────

// LS Design System v4 data palette (see ./wm/ds)
const C = {
  navy:    T.ls700,
  blue:    T.ls400,
  teal:    T.ls200,
  amber:   T.purple,
  slate:   '#94a3b8',
  primary: T.ls500,
};

// ─── Tel Tech on-demand activity, last 12 months, by metro ────────────────────
// Every figure on this page derives from these metros and the team tables below, so the cards agree.

const METROS = rawMetros as Array<{
  city: string; state: string; lat: number; lon: number; reservations: number; total_spend: number; venues: number; members: number;
}>;

const TOTAL_RESERVATIONS = METROS.reduce((s, m) => s + m.reservations, 0);
const TOTAL_SPEND        = METROS.reduce((s, m) => s + m.total_spend,  0);
const TOTAL_VENUES       = METROS.reduce((s, m) => s + m.venues,       0);
/** Employees who booked in the last 12 months (= Engagement · Active). */
const TOTAL_MEMBERS      = METROS.reduce((s, m) => s + m.members,      0);
const AVG_COST_PER_RES   = Math.round(TOTAL_SPEND / TOTAL_RESERVATIONS);

const MAP_METROS = METROS.map(m => ({
  city: m.city, state: m.state, lat: m.lat, lon: m.lon,
  util: Math.round((m.total_spend / TOTAL_SPEND) * 1000), // relative utilization
  spaces: m.reservations,
  tier:
    m.total_spend >= 60000 ? 'very-high' :
    m.total_spend >= 30000 ? 'high'      :
    m.total_spend >= 15000 ? 'moderate'  :
    m.total_spend >=  7000 ? 'low-moderate' : 'low',
}));

// ─── Data ─────────────────────────────────────────────────────────────────────

// [team, invited, joined, booked in the last 12 months]
const TEAMS: [string, number, number, number][] = [
  ['Tel Tech Enterprise', 860, 718, 498],
  ['Engineering',         412, 364, 318],
  ['Finance & Risk',      170, 126,  84],
  ['Legal & Compliance',   52,  48,  40],
  ['People & Culture',    118,  96,  70],
  ['Marketing',           145, 118,  92],
  ['Sales',               183, 156, 128],
  ['Product & Design',    100,  86,  71],
];
const ADOPTION_TABLE = TEAMS.map(([team, invited, joined]) => ({ team, invited, joined, rate: +(joined / invited * 100).toFixed(1) }));
const ENGAGEMENT_TABLE = TEAMS.map(([team, , joined, booked]) => ({ team, joined, booked, pct: Math.round(booked / joined * 100) }));
const INVITED = TEAMS.reduce((s, t) => s + t[1], 0);
const JOINED  = TEAMS.reduce((s, t) => s + t[2], 0);
const ACTIVE  = TEAMS.reduce((s, t) => s + t[3], 0);

const SPEND_TABLE = [
  { team: 'Tel Tech Enterprise', odCount: 1842, odSpend: 195340, dedCount: 11, dedSpend: 127619 },
  { team: 'Engineering',         odCount:  452, odSpend:  61870, dedCount:  3, dedSpend:  35480 },
  { team: 'Finance & Risk',      odCount:  248, odSpend:  43620, dedCount:  0, dedSpend:      0 },
  { team: 'Legal & Compliance',  odCount:  198, odSpend:  32150, dedCount:  0, dedSpend:      0 },
  { team: 'People & Culture',    odCount:  312, odSpend:  45890, dedCount:  0, dedSpend:      0 },
  { team: 'Marketing',           odCount:  275, odSpend:  39389, dedCount:  1, dedSpend:  12034 },
  { team: 'Sales',               odCount:  211, odSpend:  31650, dedCount:  0, dedSpend:      0 },
  { team: 'Product & Design',    odCount:  112, odSpend:  14800, dedCount:  0, dedSpend:      0 },
];

const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }); };
const REVIEWS_TABLE = [
  { name: 'Jamie Chen',     team: 'Tel Tech Enterprise', date: daysAgo(3),  rating: 5, comment: 'N/A' },
  { name: 'Morgan Lee',     team: 'Engineering',         date: daysAgo(8),  rating: 4, comment: 'N/A' },
  { name: 'Alex Rivera',    team: 'Marketing',           date: daysAgo(15), rating: 5, comment: 'Great location and workspace.' },
  { name: 'Sam Patel',      team: 'Sales',               date: daysAgo(22), rating: 3, comment: 'N/A' },
  { name: 'Jordan Kim',     team: 'Product & Design',    date: daysAgo(31), rating: 4, comment: 'N/A' },
  { name: 'Taylor Brooks',  team: 'People & Culture',    date: daysAgo(38), rating: 5, comment: 'N/A' },
  { name: 'Casey Nguyen',   team: 'Finance & Risk',      date: daysAgo(46), rating: 4, comment: 'N/A' },
  { name: 'Priya Sharma',   team: 'Engineering',         date: daysAgo(53), rating: 5, comment: 'Would book again.' },
];

const ADOPTION_PCT   = [70, 71, 72, 73, 74, 75, 77, 78, 79, 81, 83, 84];
const ENGAGEMENT_PCT = [62, 63, 64, 65, 66, 67, 68, 70, 71, 72, 74, 76];
const TREND_DATA = MONTHLY_RES.map((res, i) => {
  const now = new Date();
  const m = new Date(now.getFullYear(), now.getMonth() - 12 + i, 1);
  return {
    month: m.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    adoption: ADOPTION_PCT[i], engagement: ENGAGEMENT_PCT[i], reservations: res,
    spend: +(res * TOTAL_SPEND / TOTAL_RESERVATIONS / 1000).toFixed(1), // $K
  };
});
const LAST_MONTH_RES = MONTHLY_RES[MONTHLY_RES.length - 1];
const LAST_90_RES = MONTHLY_RES.slice(-3).reduce((s, v) => s + v, 0);

// Map summary stats derived from trend data
const _TD_ADOPTIONS = TREND_DATA.map(d => d.adoption);
const MAP_PERIOD_AVG = parseFloat((_TD_ADOPTIONS.reduce((s, v) => s + v, 0) / _TD_ADOPTIONS.length).toFixed(1));
const MAP_PEAK_VALUE = Math.max(..._TD_ADOPTIONS);
const MAP_GROWTH     = parseFloat(((_TD_ADOPTIONS[_TD_ADOPTIONS.length - 1] - _TD_ADOPTIONS[0]) / _TD_ADOPTIONS[0] * 100).toFixed(1));

const EMPLOYEES = [
  { rank: 1, name: 'Alex Morgan',    team: 'Engineering',         bookings: 34, spend: 6920 },
  { rank: 2, name: 'Priya Sharma',   team: 'Engineering',         bookings: 31, spend: 5870 },
  { rank: 3, name: 'James Walker',   team: 'Sales',               bookings: 28, spend: 5410 },
  { rank: 4, name: 'Casey Nguyen',   team: 'Finance & Risk',      bookings: 24, spend: 4630 },
  { rank: 5, name: 'Taylor Brooks',  team: 'Legal & Compliance',  bookings: 21, spend: 3980 },
];

// Top 5 markets by total spend
const MARKETS = [...METROS]
  .sort((a, b) => b.total_spend - a.total_spend)
  .slice(0, 5)
  .map(m => {
    const regionMap: Record<string, string> = {
      NY:'Northeast', MA:'Northeast', PA:'Mid-Atlantic', DC:'Mid-Atlantic', GA:'Southeast', FL:'Southeast', NC:'Southeast', TN:'Southeast',
      TX:'South', IL:'Midwest', MN:'Midwest', CO:'Mountain', UT:'Mountain', AZ:'Southwest', CA:'West', WA:'West', OR:'West',
    };
    return {
      name: `${m.city}, ${m.state}`,
      region: regionMap[m.state] ?? m.state,
      trendPct: parseFloat(((m.reservations / TOTAL_RESERVATIONS) * 100).toFixed(1)),
      res: m.reservations,
      avg: Math.round(m.total_spend / m.reservations),
      total: Math.round(m.total_spend),
    };
  });

// Last 30 days: last month's reservations by status
const _COMPLETED  = Math.round(LAST_MONTH_RES * 0.943);
const _ACTIVE     = Math.round(LAST_MONTH_RES * 0.016);
const _SCHEDULED  = Math.round(LAST_MONTH_RES * 0.028);
const _CANCELLED  = LAST_MONTH_RES - _COMPLETED - _ACTIVE - _SCHEDULED;
const BOOKING_STATUS = [
  { name: 'Completed', value: _COMPLETED,  color: C.navy,  pct: 94.3, trend:  1.8 },
  { name: 'Active',    value: _ACTIVE,     color: C.blue,  pct:  1.6, trend: 12.0 },
  { name: 'Scheduled', value: _SCHEDULED,  color: C.teal,  pct:  2.8, trend: -3.0 },
  { name: 'Cancelled', value: _CANCELLED,  color: C.slate, pct:  1.2, trend: -8.0 },
];

const WEEKLY_USAGE = [
  { day: 'Mon', bookings: 66, color: C.navy,  trend: -3.1 },
  { day: 'Tue', bookings: 89, color: C.blue,  trend: 15.7 },
  { day: 'Wed', bookings: 80, color: C.teal,  trend:  4.2 },
  { day: 'Thu', bookings: 84, color: C.amber, trend: 11.4 },
  { day: 'Fri', bookings: 51, color: C.slate, trend: -8.9 },
];
const WEEKLY_AVG = Math.round(WEEKLY_USAGE.reduce((s, d) => s + d.bookings, 0) / WEEKLY_USAGE.length);

const SPACE_TYPES = [
  { type: 'Meeting Room',    pct: 38, color: C.navy  },
  { type: 'Private Office',  pct: 28, color: C.blue  },
  { type: 'Hot Desk',        pct: 18, color: C.teal  },
  { type: 'Focus Room',      pct: 12, color: C.amber },
  { type: 'Conference Room', pct:  4, color: C.slate },
].map(t => ({ ...t, bookings: Math.round(LAST_90_RES * t.pct / 100) })); // past 90 days

const GATHERING_TYPES = [
  { name: 'Individual Work',     value: 58, color: C.navy  },
  { name: 'Small Group (2–4)',   value: 27, color: C.blue  },
  { name: 'Team Meeting (5–10)', value: 14, color: C.teal  },
  { name: 'Large Event (11+)',   value:  1, color: C.amber },
];

const METRIC_CARDS = [
  {
    key: 'adoption', tone:'blue' as const,
    label:'Adoption', trend:12.5,
    mainVal: JOINED.toLocaleString(), mainLabel:'Joined',
    subLabel:'Adoption rate', subVal: Math.round(JOINED / INVITED * 100), subSuffix:'%',
    progressVal: Math.round(JOINED / INVITED * 100), footnote:`${JOINED.toLocaleString()} of ${INVITED.toLocaleString()} invited`,
  },
  {
    key:'engagement', tone:'purple' as const,
    label:'Engagement', trend:8.3,
    mainVal: ACTIVE.toLocaleString(), mainLabel:'Active',
    subLabel:'Booked in the last 12 months', subVal: Math.round(ACTIVE / JOINED * 100), subSuffix:'%',
    progressVal: Math.round(ACTIVE / JOINED * 100), footnote:`${ACTIVE.toLocaleString()} of ${JOINED.toLocaleString()} joined`,
  },
  {
    key:'spend', tone:'green' as const,
    label:'Spend', trend:23.1,
    mainVal:'$' + (TOTAL_SPEND / 1000).toFixed(0) + 'K', mainLabel:'Total',
    subLabel:`${MARKETS[0].name.split(',')[0]} share of spend`, subVal: Math.round((MARKETS[0].total / TOTAL_SPEND) * 100), subSuffix:'%',
    progressVal: Math.round((MARKETS[0].total / TOTAL_SPEND) * 100), footnote:`$${AVG_COST_PER_RES} per reservation`,
  },
  {
    key:'reviews', tone:'amber' as const,
    label:'Reviews', trend:0.2,
    mainVal:'4.5', mainLabel:'Rating',
    subLabel:'Sentiment breakdown', subVal:null, subSuffix:'',
    progressVal:null, footnote:'4.5 avg rating',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtFull(n: number) { return '$' + n.toLocaleString(); }
function fmtK(n: number) { return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n); }

function TrendBadge({ value }: { value: number }) {
  if (value > 0) return <Badge tone="green"><ArrowUpRight size={12} />+{Math.abs(value).toFixed(1)}%</Badge>;
  if (value < 0) return <Badge tone="red"><ArrowDownRight size={12} />{value.toFixed(1)}%</Badge>;
  return <Badge tone="slate"><Minus size={12} />0.0%</Badge>;
}

/** Segmented control, as the Term end / Notice date toggle on License Tracker. */
function Segmented<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <div style={{ display:'inline-flex', padding:3, gap:2, borderRadius:12, background:T.page, border:`1px solid ${T.border}` }}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={o.value} onClick={() => onChange(o.value)} style={{ height:28, padding:'0 12px', borderRadius:9, border: on ? `1px solid ${T.border}` : '1px solid transparent', background: on ? '#fff' : 'transparent', boxShadow: on ? '0 1px 2px rgba(0,0,0,.06)' : 'none', color: on ? T.ls500 : T.muted, fontSize:12, fontWeight: on ? 600 : 500, cursor:'pointer', fontFamily:FONT, whiteSpace:'nowrap' }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Legend({ items }: { items: { label: string; color: string; value?: React.ReactNode }[] }) {
  return (
    <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
      {items.map(it => (
        <div key={it.label} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:T.text }}>
          <span style={{ width:8, height:8, borderRadius:9999, background:it.color, flexShrink:0 }} />
          {it.label}{it.value !== undefined && <b style={{ fontWeight:600, ...NUM }}>{it.value}</b>}
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface WorkplaceManagerDashboardProps {
  isAIDrawerOpen?: boolean;
  onAIAssistantOpen?: () => void;
}

export function WorkplaceManagerDashboard({ isAIDrawerOpen = false, onAIAssistantOpen = () => {} }: WorkplaceManagerDashboardProps) {
  const [activeMetric, setActiveMetric] = useState('adoption');
  const [trendMetric, setTrendMetric] = useState<'adoption'|'engagement'|'spend'>('adoption');
  const [trendPeriod, setTrendPeriod] = useState<'12'|'6'|'3'>('12');
  const [teamFilter, setTeamFilter] = useState('');
  const [perPage, setPerPage] = useState(5);

  const q = teamFilter.toLowerCase();

  const trendKey = trendMetric;
  const trendData = TREND_DATA.slice(-Number(trendPeriod));
  const last = trendData[trendData.length - 1][trendKey] as number;
  const prev = trendData[trendData.length - 2][trendKey] as number;
  const latestDiff = (last - prev).toFixed(1);

  const periodAvg = (trendData.reduce((s, d) => s + (d[trendKey] as number), 0) / trendData.length).toFixed(1);
  const peak = Math.max(...trendData.map(d => d[trendKey] as number)).toFixed(1);
  const growth = ((last - (trendData[0][trendKey] as number)) / (trendData[0][trendKey] as number) * 100).toFixed(1);
  const unit = trendMetric === 'spend' ? 'K' : '%';
  const pre = trendMetric === 'spend' ? '$' : '';

  const totalBookings = BOOKING_STATUS.reduce((s, b) => s + b.value, 0);
  const marketsTotal = MARKETS.reduce((s, m) => s + m.total, 0);
  const marketMax = Math.max(...MARKETS.map(m => m.total));

  const inputStyle: React.CSSProperties = {
    height:34, borderRadius:10, border:`1px solid ${T.borderStrong}`,
    padding:'0 10px', fontSize:13, fontFamily:FONT, color:T.text, backgroundColor:'#fff', outline:'none',
  };
  const selectStyle: React.CSSProperties = {
    ...inputStyle, paddingRight:28, appearance:'none' as const,
    backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat:'no-repeat', backgroundPosition:'right 9px center', cursor:'pointer',
  };

  const tdName: React.CSSProperties = { ...td, fontWeight:500, color:T.heading };
  const totalTd: React.CSSProperties = { ...td, fontWeight:600, color:T.heading, borderBottom:'none', borderTop:`1px solid ${T.border}`, background:T.page };
  const hov = { onMouseEnter: (e: React.MouseEvent<HTMLTableRowElement>) => (e.currentTarget.style.backgroundColor=T.page), onMouseLeave: (e: React.MouseEvent<HTMLTableRowElement>) => (e.currentTarget.style.backgroundColor='transparent') };
  const tableStyle: React.CSSProperties = { width:'100%', borderCollapse:'collapse', fontSize:13, ...NUM };

  return (
    <>
    <div style={{ minHeight:'100vh', backgroundColor:T.page, fontFamily:FONT, color:T.text }}>

      <PageHeader
        variant="light"
        breadcrumb={['Workplace Manager']}
        icon={<LayoutDashboard />}
        title="Dashboard"
        subtitle="Adoption, engagement and spend across your flex workplace portfolio."
        onAIAssistantOpen={onAIAssistantOpen}
        isAIDrawerOpen={isAIDrawerOpen}
        hideAIButton
      >
        <FilterButton label="Region" value="US" />
        <FilterButton label="Team" value="All" />
        <FilterButton label="Period" value="Last 12 months" />
      </PageHeader>

      <div style={{ maxWidth:1440, margin:'0 auto', padding:'20px 32px 56px', display:'flex', flexDirection:'column', gap:32 }}>

        {/* ── Portfolio overview ────────────────────────────────────────── */}
        <Section label="Portfolio overview">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 }}>
            {[
              { val: TOTAL_MEMBERS.toLocaleString(),          label:'Active team members',  detail:'Joined and booking',                 tone:'blue' as const },
              { val: TOTAL_RESERVATIONS.toLocaleString(),     label:'Total reservations',   detail:'All space types',             tone:'purple' as const },
              { val: '$' + AVG_COST_PER_RES.toLocaleString(), label:'Cost per reservation', detail:`${fmtFull(Math.round(TOTAL_SPEND))} total spend`, tone:'green' as const },
              { val: TOTAL_VENUES.toLocaleString(),           label:'Active venues',        detail:`${METROS.length} metros`,   tone:'amber' as const },
            ].map(({ val, label, detail, tone }) => (
              <Card key={label} pad="20px 22px">
                <div style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', textTransform:'uppercase', color:T.muted }}>{label}</div>
                <div style={{ fontSize:30, fontWeight:700, color:T.heading, lineHeight:1.15, margin:'4px 0 2px', letterSpacing:'-0.02em', ...NUM }}>{val}</div>
                <div style={{ fontSize:12, color:T.muted }}>{detail}</div>
              </Card>
            ))}
          </div>
        </Section>

        {/* ── Performance ───────────────────────────────────────────────── */}
        <Section label="Performance">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:16 }}>
            {METRIC_CARDS.map(m => {
              const isActive = activeMetric === m.key;
              return (
                <button key={m.key} onClick={() => setActiveMetric(m.key)} style={{ textAlign:'left', fontFamily:FONT, backgroundColor:'#fff', borderRadius:16, border: isActive ? `1.5px solid ${T.ls500}` : `1px solid ${T.border}`, boxShadow: isActive ? `0 0 0 4px ${T.ls50}` : T.shadowCard, padding: isActive ? '17.5px 19.5px' : '18px 20px', cursor:'pointer', display:'flex', flexDirection:'column', gap:10, transition:'border-color 150ms, box-shadow 150ms' }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, minHeight:28 }}>
                      <span style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', textTransform:'uppercase', color: isActive ? T.ls500 : T.muted }}>{m.label}</span>
                    </div>
                    <TrendBadge value={m.trend} />
                  </div>
                  <div style={{ display:'flex', alignItems:'baseline', gap:6 }}>
                    <span style={{ fontSize:26, fontWeight:700, color:T.heading, letterSpacing:'-0.02em', ...NUM }}>{m.mainVal}</span>
                    <span style={{ fontSize:13, color:T.muted }}>{m.mainLabel}</span>
                  </div>
                  {m.subVal !== null ? (
                    <div style={{ width:'100%' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                        <span style={{ fontSize:12, color:T.muted }}>{m.subLabel}</span>
                        <span style={{ fontSize:12, fontWeight:600, color:T.text, ...NUM }}>{m.subVal}{m.subSuffix}</span>
                      </div>
                      <Progress pct={m.progressVal ?? 0} />
                    </div>
                  ) : (
                    <div style={{ width:'100%' }}>
                      <div style={{ fontSize:12, color:T.muted, marginBottom:6 }}>{m.subLabel}</div>
                      <div style={{ height:6, borderRadius:9999, overflow:'hidden', display:'flex', gap:2 }}>
                        <div style={{ flex:3, backgroundColor:T.success, borderRadius:3 }} />
                        <div style={{ flex:1, backgroundColor:T.warning, borderRadius:3 }} />
                        <div style={{ flex:0.4, backgroundColor:T.danger, borderRadius:3 }} />
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize:12, color:T.disabled, ...NUM }}>{m.footnote}</div>
                </button>
              );
            })}
          </div>

          {(() => {
            const titleMap: Record<string, [string, string]> = {
              adoption:   ['Team adoption',   'Invitations accepted, by team'],
              engagement: ['Team engagement', 'Booking activity relative to team size'],
              spend:      ['Team spend',       'OnDemand and Dedicated reservation costs, by team'],
              reviews:    ['Recent reviews',   'Member ratings and comments'],
            };
            const [title, subtitle] = titleMap[activeMetric] ?? titleMap.adoption;

            return (
              <Card pad={0} style={{ overflow:'hidden' }}>
                <CardHead
                  style={{ padding:'20px 24px 0' }}
                  title={title}
                  sub={subtitle}
                  right={
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ position:'relative' }}>
                        <Search style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', width:14, height:14, color:T.disabled }} />
                        <input style={{ ...inputStyle, paddingLeft:30, width:180 }} placeholder="Filter teams" value={teamFilter} onChange={e => setTeamFilter(e.target.value)} />
                      </div>
                      <select style={{ ...selectStyle, width:130 }} value={perPage} onChange={e => setPerPage(Number(e.target.value))}>
                        <option value={5}>5 per page</option>
                        <option value={10}>10 per page</option>
                      </select>
                    </div>
                  }
                />

                {activeMetric === 'adoption' && (() => {
                  const rows = ADOPTION_TABLE.filter(r => !q || r.team.toLowerCase().includes(q)).slice(0, perPage);
                  return (
                    <table style={tableStyle}>
                      <thead><tr>
                        {['Team','Invited','Joined','Adoption'].map((h, i) => <th key={h} style={{ ...th, paddingLeft: i === 0 ? 24 : 12, paddingRight: i === 3 ? 24 : 12, textAlign: i === 0 ? 'left' : 'right', width: i === 3 ? '32%' : undefined }}>{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {rows.map(row => (
                          <tr key={row.team} {...hov}>
                            <td style={{ ...tdName, paddingLeft:24 }}>{row.team}</td>
                            <td style={{ ...td, textAlign:'right' }}>{row.invited.toLocaleString()}</td>
                            <td style={{ ...td, textAlign:'right' }}>{row.joined.toLocaleString()}</td>
                            <td style={{ ...td, paddingRight:24 }}>
                              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                <div style={{ flex:1 }}><Progress pct={row.rate} /></div>
                                <span style={{ width:48, textAlign:'right', fontWeight:500 }}>{row.rate.toFixed(1)}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td style={{ ...totalTd, paddingLeft:24 }}>Total</td><td style={{ ...totalTd, textAlign:'right' }}>{INVITED.toLocaleString()}</td><td style={{ ...totalTd, textAlign:'right' }}>{JOINED.toLocaleString()}</td><td style={{ ...totalTd, paddingRight:24, textAlign:'right' }}>{(JOINED / INVITED * 100).toFixed(1)}%</td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}

                {activeMetric === 'engagement' && (() => {
                  const rows = ENGAGEMENT_TABLE.filter(r => !q || r.team.toLowerCase().includes(q)).slice(0, perPage);
                  return (
                    <table style={tableStyle}>
                      <thead><tr>
                        {['Team','Employees joined','Employees booked','Engagement'].map((h, i) => <th key={h} style={{ ...th, paddingLeft: i === 0 ? 24 : 12, paddingRight: i === 3 ? 24 : 12, textAlign: i === 0 ? 'left' : 'right', width: i === 3 ? '32%' : undefined }}>{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {rows.map(row => (
                          <tr key={row.team} {...hov}>
                            <td style={{ ...tdName, paddingLeft:24 }}>{row.team}</td>
                            <td style={{ ...td, textAlign:'right' }}>{row.joined.toLocaleString()}</td>
                            <td style={{ ...td, textAlign:'right' }}>{row.booked.toLocaleString()}</td>
                            <td style={{ ...td, paddingRight:24 }}>
                              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                <div style={{ flex:1 }}><Progress pct={row.pct} color={T.purple} /></div>
                                <span style={{ width:48, textAlign:'right', fontWeight:500 }}>{row.pct}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td style={{ ...totalTd, paddingLeft:24 }}>Total</td><td style={{ ...totalTd, textAlign:'right' }}>{JOINED.toLocaleString()}</td><td style={{ ...totalTd, textAlign:'right' }}>{ACTIVE.toLocaleString()}</td><td style={{ ...totalTd, paddingRight:24, textAlign:'right' }}>{Math.round(ACTIVE / JOINED * 100)}%</td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}

                {activeMetric === 'spend' && (() => {
                  const rows = SPEND_TABLE.filter(r => !q || r.team.toLowerCase().includes(q)).slice(0, perPage);
                  const bL: React.CSSProperties = { borderLeft:`1px solid ${T.border}` };
                  return (
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={{ ...th, paddingLeft:24, verticalAlign:'bottom' }} rowSpan={2}>Team</th>
                          <th style={{ ...th, textAlign:'center', ...bL, borderBottom:`1px solid ${T.hairline}` }} colSpan={2}>OnDemand</th>
                          <th style={{ ...th, textAlign:'center', ...bL, borderBottom:`1px solid ${T.hairline}` }} colSpan={2}>Dedicated</th>
                          <th style={{ ...th, textAlign:'center', ...bL, borderBottom:`1px solid ${T.hairline}` }} colSpan={2}>Total</th>
                        </tr>
                        <tr>
                          {['Count','Spend','Count','Spend','Count','Spend'].map((h, i) => (
                            <th key={i} style={{ ...th, fontSize:10, color:T.disabled, padding:'6px 12px', ...(i % 2 === 0 ? bL : {}) }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map(row => (
                          <tr key={row.team} {...hov}>
                            <td style={{ ...tdName, paddingLeft:24 }}>{row.team}</td>
                            <td style={{ ...td, ...bL }}>{row.odCount.toLocaleString()}</td>
                            <td style={td}>{fmtFull(row.odSpend)}</td>
                            <td style={{ ...td, ...bL }}>{row.dedCount.toLocaleString()}</td>
                            <td style={td}>{row.dedSpend > 0 ? fmtFull(row.dedSpend) : '$0'}</td>
                            <td style={{ ...td, ...bL }}>{(row.odCount + row.dedCount).toLocaleString()}</td>
                            <td style={{ ...td, fontWeight:600, color:T.heading }}>{fmtFull(row.odSpend + row.dedSpend)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td style={{ ...totalTd, paddingLeft:24 }}>Total</td>
                          <td style={{ ...totalTd, ...bL }}>3,650</td><td style={totalTd}>$464,709</td>
                          <td style={{ ...totalTd, ...bL }}>15</td><td style={totalTd}>$175,133</td>
                          <td style={{ ...totalTd, ...bL }}>3,665</td><td style={totalTd}>$639,842</td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}

                {activeMetric === 'reviews' && (() => {
                  const rows = REVIEWS_TABLE.filter(r => !q || r.name.toLowerCase().includes(q) || r.team.toLowerCase().includes(q)).slice(0, perPage);
                  return (
                    <table style={tableStyle}>
                      <thead><tr>
                        {['Name','Team','Date','Rating','Comments'].map((h, i) => <th key={h} style={{ ...th, paddingLeft: i === 0 ? 24 : 12 }}>{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {rows.map(row => (
                          <tr key={`${row.name}-${row.date}`} {...hov}>
                            <td style={{ ...tdName, paddingLeft:24 }}>{row.name}</td>
                            <td style={td}>{row.team}</td>
                            <td style={td}>{row.date}</td>
                            <td style={td}>
                              <span style={{ display:'inline-flex', gap:1 }}>
                                {[1,2,3,4,5].map(n => <Star key={n} size={13} fill={n <= row.rating ? T.warning : 'none'} color={n <= row.rating ? T.warning : T.borderStrong} />)}
                              </span>
                            </td>
                            <td style={{ ...td, color: row.comment === 'N/A' ? T.disabled : T.text }}>{row.comment === 'N/A' ? '—' : row.comment}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                })()}
              </Card>
            );
          })()}
        </Section>

        {/* ── Trends ────────────────────────────────────────────────────── */}
        <Section label="Trends">
          <Card pad="20px 24px">
            <CardHead
              title="Trends over time"
              sub={<span>Historical performance across key KPIs · <span style={{ color:T.tint.green[2], fontWeight:600 }}>+{pre}{latestDiff}{unit} latest month</span></span>}
              right={
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <Segmented value={trendMetric} onChange={setTrendMetric} options={[{ value:'adoption', label:'Adoption' }, { value:'engagement', label:'Engagement' }, { value:'spend', label:'Spend' }]} />
                  <Segmented value={trendPeriod} onChange={setTrendPeriod} options={[{ value:'12', label:'12 months' }, { value:'6', label:'6 months' }, { value:'3', label:'3 months' }]} />
                </div>
              }
            />
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top:8, right:8, left:0, bottom:0 }}>
                <CartesianGrid vertical={false} stroke={T.hairline} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={40}
                  tickFormatter={v => trendMetric === 'spend' ? `$${v}K` : `${v}%`}
                  domain={trendMetric === 'spend' ? [30, 70] : [50, 100]}
                  ticks={trendMetric === 'spend' ? [30, 40, 50, 60, 70] : [50, 60, 70, 80, 90, 100]}
                />
                <Tooltip
                  formatter={(val: number) => [trendMetric === 'spend' ? `$${val}K` : `${val}%`, trendMetric.charAt(0).toUpperCase() + trendMetric.slice(1)]}
                  contentStyle={tooltipStyle}
                />
                <Area type="monotone" dataKey={trendMetric} stroke={T.ls500} strokeWidth={2} fill={T.ls500} fillOpacity={0.08} dot={{ r:3, fill:T.ls500, strokeWidth:0 }} activeDot={{ r:5 }} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12, marginTop:16 }}>
              {[
                { label:'Period average', val:`${pre}${periodAvg}${unit}`, color:T.heading },
                { label:'Peak',           val:`${pre}${peak}${unit}`,      color:T.heading },
                { label:'Total growth',   val:`+${growth}%`,          color:T.tint.green[2] },
              ].map(({ label, val, color }) => (
                <div key={label} style={{ border:`1px solid ${T.border}`, borderRadius:12, padding:'12px 14px' }}>
                  <div style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', textTransform:'uppercase', color:T.muted, marginBottom:4 }}>{label}</div>
                  <div style={{ fontSize:20, fontWeight:700, color, ...NUM }}>{val}</div>
                </div>
              ))}
            </div>
          </Card>
        </Section>

        {/* ── Footprint ─────────────────────────────────────────────────── */}
        <Section label="Footprint">
          <div style={{ display:'grid', gridTemplateColumns:'minmax(0, 2fr) minmax(300px, 1fr)', gap:16 }}>
            <Card pad="20px 24px">
              <USActivityHeatmap
                metros={MAP_METROS}
                stats={{ periodAvg: MAP_PERIOD_AVG, peakValue: MAP_PEAK_VALUE, totalGrowth: MAP_GROWTH }}
                showStats={false}
              />
            </Card>

            {/* Top markets, ranked like Locations by cost */}
            <Card pad="20px 24px" style={{ display:'flex', flexDirection:'column' }}>
              <CardHead title="Top markets" sub={`Top 5 of ${METROS.length} metros by spend`} />
              <div style={{ display:'flex', flexDirection:'column', flex:1 }}>
                {MARKETS.map((m, i) => (
                  <div key={m.name} style={{ display:'flex', gap:12, padding:'12px 0', borderTop: i ? `1px solid ${T.hairline}` : 'none' }}>
                    <span style={{ fontSize:12, color:T.disabled, width:14, paddingTop:1, ...NUM }}>{i + 1}</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                        <span style={{ fontSize:13, fontWeight:600, color:T.heading }}>{m.name}</span>
                        <span style={{ fontSize:13, fontWeight:600, color:T.heading, ...NUM }}>{fmtFull(m.total)}</span>
                      </div>
                      <div style={{ fontSize:12, color:T.muted, margin:'2px 0 8px', ...NUM }}>{m.region} · {m.res.toLocaleString()} reservations · ${m.avg} avg</div>
                      <Progress pct={(m.total / marketMax) * 100} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:12, borderTop:`1px solid ${T.hairline}` }}>
                <button style={btn.link}>See all markets <ArrowRight size={14} /></button>
                <span style={{ fontSize:12, color:T.muted, ...NUM }}>{fmtFull(marketsTotal)} top 5</span>
              </div>
            </Card>
          </div>
        </Section>

        {/* ── People ────────────────────────────────────────────────────── */}
        <Section label="People">
          <Card pad={0} style={{ overflow:'hidden' }}>
            <CardHead
              style={{ padding:'20px 24px 0' }}
              title="Most engaged employees"
              sub="Ranked by bookings and spend"
              right={<div style={{ textAlign:'right' }}><div style={{ fontSize:20, fontWeight:700, color:T.heading, ...NUM }}>{TOTAL_MEMBERS.toLocaleString()}</div><div style={{ fontSize:12, color:T.muted }}>Total users</div></div>}
            />
            <table style={tableStyle}>
              <thead>
                <tr>{['#','Employee','Team','Bookings','Spend'].map((h, i) => <th key={h} style={{ ...th, paddingLeft: i === 0 ? 24 : 12, textAlign: i > 2 ? 'right' : 'left', paddingRight: i === 4 ? 24 : 12 }}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {EMPLOYEES.map(e => (
                  <tr key={e.rank} {...hov}>
                    <td style={{ ...td, paddingLeft:24, width:40, color:T.disabled }}>{e.rank}</td>
                    <td style={td}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <span style={{ width:28, height:28, borderRadius:9999, background:T.ls50, color:T.ls700, display:'grid', placeItems:'center', fontSize:11, fontWeight:600 }}>{e.name.split(' ').map(w => w[0]).join('')}</span>
                        <span style={{ fontWeight:500, color:T.heading }}>{e.name}</span>
                      </div>
                    </td>
                    <td style={td}><Badge tone="slate">{e.team}</Badge></td>
                    <td style={{ ...td, textAlign:'right' }}>{e.bookings}</td>
                    <td style={{ ...td, textAlign:'right', paddingRight:24, fontWeight:600, color:T.heading }}>{fmtFull(e.spend)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding:'12px 24px' }}>
              <button style={btn.link}>View all employees <ArrowRight size={14} /></button>
            </div>
          </Card>
        </Section>

        {/* ── Usage patterns ────────────────────────────────────────────── */}
        <Section label="Usage patterns">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <Card pad="20px 24px">
              <CardHead
                title="Bookings by status"
                sub={`${totalBookings.toLocaleString()} bookings · Last 30 days`}
                right={<FilterButton value="Last 30 days" />}
              />
              <div style={{ display:'flex', height:12, borderRadius:9999, overflow:'hidden', gap:2, margin:'4px 0 20px' }}>
                {BOOKING_STATUS.map(b => <div key={b.name} title={`${b.name} ${b.pct}%`} style={{ flex:`${b.pct} 0 0`, minWidth:6, background:b.color }} />)}
              </div>
              <div style={{ display:'flex', flexDirection:'column' }}>
                {BOOKING_STATUS.map((b, i) => (
                  <div key={b.name} style={{ display:'grid', gridTemplateColumns:'1fr 80px 64px 56px', alignItems:'center', gap:8, padding:'10px 0', borderTop: i ? `1px solid ${T.hairline}` : 'none', fontSize:13, ...NUM }}>
                    <span style={{ display:'flex', alignItems:'center', gap:8, color:T.text }}>
                      <span style={{ width:8, height:8, borderRadius:9999, background:b.color }} />{b.name}
                    </span>
                    <span style={{ textAlign:'right', color:T.muted }}>{b.value.toLocaleString()}</span>
                    <span style={{ textAlign:'right', fontWeight:600, color:T.heading }}>{b.pct}%</span>
                    <span style={{ textAlign:'right', fontSize:12, fontWeight:600, color: b.trend > 0 ? T.tint.green[2] : T.tint.red[2] }}>{b.trend > 0 ? '+' : ''}{b.trend}%</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card pad="20px 24px">
              <CardHead
                title="Weekly usage"
                sub={`Peak day Tuesday (${WEEKLY_USAGE[1].bookings}) · Last 30 days`}
                right={<FilterButton value="Last 30 days" />}
              />
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={WEEKLY_USAGE} margin={{ top:4, right:4, left:0, bottom:0 }}>
                  <CartesianGrid vertical={false} stroke={T.hairline} />
                  <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                  <YAxis tick={axisTick} axisLine={false} tickLine={false} width={36}  />
                  <Tooltip formatter={(val: number) => [fmtK(val), 'Bookings']} contentStyle={tooltipStyle} cursor={{ fill:T.page }} />
                  <ReferenceLine y={WEEKLY_AVG} stroke={T.disabled} strokeDasharray="4 3" />
                  <Bar dataKey="bookings" radius={[6,6,0,0]} maxBarSize={56}>
                    {WEEKLY_USAGE.map(d => <Cell key={d.day} fill={d.day === 'Tue' ? T.ls500 : T.ls200} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:8, marginTop:12, paddingTop:12, borderTop:`1px solid ${T.hairline}`, textAlign:'center' }}>
                {WEEKLY_USAGE.map(d => (
                  <div key={d.day}>
                    <div style={{ fontSize:12, color:T.muted }}>{d.day}</div>
                    <div style={{ fontSize:12, fontWeight:600, color: d.trend > 0 ? T.tint.green[2] : T.tint.red[2], ...NUM }}>{d.trend > 0 ? '+' : ''}{d.trend}%</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card pad="20px 24px">
              <CardHead title="Space type usage" sub="Reservations by space type · Past 90 days" />
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {SPACE_TYPES.map(s => (
                  <div key={s.type}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:13 }}>
                      <span style={{ color:T.text, fontWeight:500 }}>{s.type}</span>
                      <span style={{ color:T.muted, ...NUM }}>{s.bookings} bookings · <b style={{ color:T.heading, fontWeight:600 }}>{s.pct}%</b></span>
                    </div>
                    <Progress pct={s.pct / 0.38} color={s.color} />
                  </div>
                ))}
              </div>
            </Card>

            <Card pad="20px 24px">
              <CardHead title="Gathering type" sub="Share of reservations by group size · Past 90 days" right={<Badge tone="blue">Avg 2.8 people</Badge>} />
              <div style={{ display:'flex', alignItems:'center', gap:24 }}>
                <div style={{ position:'relative', width:170, height:170, flexShrink:0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={GATHERING_TYPES} dataKey="value" cx="50%" cy="50%" innerRadius={56} outerRadius={80} paddingAngle={2} startAngle={90} endAngle={-270} stroke="none">
                        {GATHERING_TYPES.map((g, i) => <Cell key={i} fill={g.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position:'absolute', inset:0, display:'grid', placeItems:'center', textAlign:'center', pointerEvents:'none' }}>
                    <div>
                      <div style={{ fontSize:22, fontWeight:700, color:T.heading }}>58%</div>
                      <div style={{ fontSize:11, color:T.muted }}>Individual</div>
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:12, flex:1 }}>
                  {GATHERING_TYPES.map(g => (
                    <div key={g.name} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8, fontSize:13 }}>
                      <span style={{ display:'flex', alignItems:'center', gap:8, color:T.text }}>
                        <span style={{ width:8, height:8, borderRadius:9999, background:g.color }} />{g.name}
                      </span>
                      <b style={{ fontWeight:600, color:T.heading, ...NUM }}>{g.value}%</b>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </Section>

        {/* ── Related tools ─────────────────────────────────────────────── */}
        <Section label="Related tools">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16 }}>
            {[
              { tone:'blue' as const,   title:'Scenario Modeler', desc:'Model future portfolio configurations by business unit.' },
              {  tone:'green' as const,  title:'License Tracker',  desc:'Every lease and license, and every decision date, in one place.' },
              {   tone:'purple' as const, title:'Data API',         desc:'Export workplace usage and spend data into your own systems.' },
            ].map(({ tone, title, desc }) => (
              <div key={title} style={{ display:'flex', alignItems:'flex-start', gap:14, padding:'18px 20px', borderRadius:16, background:'#fff', border:`1px solid ${T.border}`, boxShadow:T.shadowCard, cursor:'pointer', transition:'border-color 150ms' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor=T.ls200)}
                onMouseLeave={e => (e.currentTarget.style.borderColor=T.border)}
              >
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:600, color:T.heading, marginBottom:3 }}>{title}</div>
                  <div style={{ fontSize:13, color:T.muted, lineHeight:1.5 }}>{desc}</div>
                </div>
                <ArrowRight size={16} color={T.disabled} />
              </div>
            ))}
          </div>
        </Section>

      </div>
    </div>
    <DataAssistant />
    </>
  );
}

export default WorkplaceManagerDashboard;
