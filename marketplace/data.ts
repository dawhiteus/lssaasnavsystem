// Made-up marketplace data for the Search & Browse prototype.
// Every venue, address, person and review here is invented. No real customer or venue names.

export type SpaceType = 'desk' | 'meeting' | 'office' | 'event';
export type PriceUnit = 'hour' | 'day' | 'month';
export type Scene = 'lounge' | 'desks' | 'meeting' | 'office' | 'event' | 'library';

export interface Venue {
  id: string;
  name: string;
  hood: string;
  address: string;
  kind: string;
  rating: number;
  reviews: number;
  pro: boolean;
  about: string;
  hours: string;
  amenities: string[];
  x: number; // position on the prototype map, 0–1000
  y: number; // 0–700
  host: { name: string; role: string; replies: string };
}

export interface Space {
  id: string;
  venueId: string;
  type: SpaceType;
  name: string;        // what the space is, place-first titles come from venue + name
  capacity: number;
  price: number;
  unit: PriceUnit;
  instant: boolean;    // false = request to book
  scene: Scene;
  tone: number;        // 0–3, varies the placeholder photo
  rating: number;
  reviews: number;
  amenities: string[];
  description: string;
  openFrom: number;    // first bookable hour
  openTo: number;      // last hour (exclusive)
  booked: number[];    // hours already taken on the selected day
}

export const TYPE_LABEL: Record<SpaceType, string> = {
  desk: 'Desk', meeting: 'Meeting room', office: 'Private office', event: 'Event space',
};

export const TYPE_PLURAL: Record<SpaceType, string> = {
  desk: 'Desks', meeting: 'Meeting rooms', office: 'Offices', event: 'Event spaces',
};

export const AMENITIES = [
  'WiFi', 'Coffee and tea', 'Phone booths', 'Whiteboard', 'Screen', 'Video calls',
  'Kitchen', 'Reception', 'Step-free access', 'Bike storage', 'Showers', 'Parking',
  'Printing', 'Pet friendly', '24/7 access', 'Lockers',
];

export const HOODS = ['Financial District', 'SoMa', 'Mission', 'Hayes Valley', 'Mid Market', 'North Beach', 'Embarcadero', 'Dogpatch', 'Inner Sunset'];

export const VENUES: Venue[] = [
  { id: 'harbourline', name: 'Harbourline Commons', hood: 'SoMa', address: '410 Beacon Street, San Francisco', kind: 'Coworking',
    rating: 4.8, reviews: 126, pro: true, hours: 'Mon to Fri, 7 AM to 8 PM',
    about: 'A bright coworking floor two blocks from the train, with quiet zones, phone booths and a staffed front desk. Good for focus days and small team meetings.',
    amenities: ['WiFi', 'Coffee and tea', 'Phone booths', 'Reception', 'Kitchen', 'Step-free access', 'Lockers', 'Printing'],
    x: 690, y: 400, host: { name: 'Jordan Ellis', role: 'Community lead', replies: 'Usually replies within an hour' } },
  { id: 'foundry', name: 'The Foundry Rooms', hood: 'Mission', address: '1880 Alder Street, San Francisco', kind: 'Meeting rooms',
    rating: 4.9, reviews: 84, pro: true, hours: 'Mon to Sat, 8 AM to 9 PM',
    about: 'Converted workshop with six meeting rooms of different sizes, natural light and good video-call kit. Catering on request.',
    amenities: ['WiFi', 'Screen', 'Video calls', 'Whiteboard', 'Coffee and tea', 'Reception', 'Step-free access'],
    x: 520, y: 575, host: { name: 'Marisol Vega', role: 'Venue manager', replies: 'Usually replies within 2 hours' } },
  { id: 'northgate', name: 'Northgate Studio', hood: 'Financial District', address: '75 Cedar Plaza, 14th floor, San Francisco', kind: 'Serviced offices',
    rating: 4.7, reviews: 61, pro: true, hours: 'Mon to Fri, 7 AM to 7 PM',
    about: 'Serviced offices high above the Financial District, with furnished private rooms, a lounge and meeting rooms on the same floor.',
    amenities: ['WiFi', 'Reception', 'Kitchen', 'Phone booths', 'Printing', 'Showers', '24/7 access'],
    x: 735, y: 205, host: { name: 'Priya Natarajan', role: 'Sales manager', replies: 'Usually replies within a day' } },
  { id: 'larkspur', name: 'Larkspur House', hood: 'Hayes Valley', address: '322 Larkspur Avenue, San Francisco', kind: 'Coworking',
    rating: 4.6, reviews: 47, pro: false, hours: 'Mon to Fri, 8 AM to 6 PM',
    about: 'A small, calm coworking house with a garden, long tables and two meeting rooms upstairs.',
    amenities: ['WiFi', 'Coffee and tea', 'Kitchen', 'Pet friendly', 'Bike storage', 'Whiteboard'],
    x: 430, y: 365, host: { name: 'Sam Okafor', role: 'Owner', replies: 'Usually replies within 3 hours' } },
  { id: 'pier9', name: 'Pier Nine Workshop', hood: 'Embarcadero', address: 'Pier 9, Waterfront Way, San Francisco', kind: 'Event and meeting space',
    rating: 4.9, reviews: 38, pro: true, hours: 'Daily, 8 AM to 10 PM',
    about: 'A waterfront workshop space for offsites and workshops, with a large open room and two breakout rooms.',
    amenities: ['WiFi', 'Screen', 'Video calls', 'Whiteboard', 'Kitchen', 'Step-free access', 'Parking'],
    x: 850, y: 255, host: { name: 'Leah Brandt', role: 'Events lead', replies: 'Usually replies within 2 hours' } },
  { id: 'copperline', name: 'Copperline Offices', hood: 'Mid Market', address: '1020 Copper Street, San Francisco', kind: 'Serviced offices',
    rating: 4.5, reviews: 29, pro: false, hours: 'Mon to Fri, 7 AM to 7 PM',
    about: 'Private offices for two to twelve people, furnished and ready, month to month.',
    amenities: ['WiFi', 'Reception', 'Kitchen', 'Printing', 'Lockers', '24/7 access'],
    x: 585, y: 315, host: { name: 'Owen Price', role: 'Building manager', replies: 'Usually replies within a day' } },
  { id: 'greenwich', name: 'Greenwich Library Rooms', hood: 'North Beach', address: '48 Greenwich Lane, San Francisco', kind: 'Library',
    rating: 4.4, reviews: 112, pro: false, hours: 'Tue to Sat, 10 AM to 6 PM',
    about: 'Bookable study and meeting rooms at the neighbourhood library. Free for members of the program.',
    amenities: ['WiFi', 'Whiteboard', 'Step-free access', 'Printing'],
    x: 640, y: 95, host: { name: 'Library desk', role: 'Front desk', replies: 'Usually replies within a day' } },
  { id: 'atlas', name: 'Atlas & Pine', hood: 'Financial District', address: '200 Pine Row, San Francisco', kind: 'Coworking',
    rating: 4.7, reviews: 203, pro: true, hours: 'Mon to Fri, 6 AM to 10 PM',
    about: 'A large coworking space with three floors, a café, phone booths on every floor and plenty of meeting rooms.',
    amenities: ['WiFi', 'Coffee and tea', 'Phone booths', 'Reception', 'Showers', 'Bike storage', 'Video calls', '24/7 access'],
    x: 770, y: 160, host: { name: 'Hana Ito', role: 'Community manager', replies: 'Usually replies within an hour' } },
  { id: 'sunset', name: 'Sunset Desk Club', hood: 'Inner Sunset', address: '915 Irving Way, San Francisco', kind: 'Coworking',
    rating: 4.6, reviews: 33, pro: false, hours: 'Mon to Fri, 8 AM to 6 PM',
    about: 'A neighbourhood desk club near the park. Quiet, friendly and close to home for people in the west of the city.',
    amenities: ['WiFi', 'Coffee and tea', 'Kitchen', 'Bike storage', 'Pet friendly'],
    x: 150, y: 470, host: { name: 'Nora Fischer', role: 'Owner', replies: 'Usually replies within 2 hours' } },
  { id: 'brannan', name: 'Brannan Yard', hood: 'Dogpatch', address: '600 Yard Street, San Francisco', kind: 'Team suites',
    rating: 4.8, reviews: 22, pro: true, hours: 'Mon to Fri, 7 AM to 8 PM',
    about: 'Team suites in a converted warehouse, each with its own meeting room. Shared kitchen and roof terrace.',
    amenities: ['WiFi', 'Kitchen', 'Reception', 'Showers', 'Bike storage', 'Parking', 'Video calls'],
    x: 815, y: 560, host: { name: 'Diego Ramos', role: 'Leasing lead', replies: 'Usually replies within a day' } },
];

const S = (id: string, venueId: string, type: SpaceType, name: string, capacity: number, price: number, unit: PriceUnit,
  instant: boolean, scene: Scene, tone: number, rating: number, reviews: number, booked: number[] = [], extra: Partial<Space> = {}): Space => {
  const v = VENUES.find(x => x.id === venueId)!;
  return {
    id, venueId, type, name, capacity, price, unit, instant, scene, tone, rating, reviews,
    amenities: v.amenities.slice(0, 6),
    description: '',
    openFrom: 8, openTo: 18, booked,
    ...extra,
  };
};

export const SPACES: Space[] = [
  S('hl-pass', 'harbourline', 'desk', 'Day pass', 1, 45, 'day', true, 'desks', 0, 4.8, 74, [], { description: 'A desk on the open floor for the day, with coffee, phone booths and the quiet zone included.' }),
  S('hl-m6', 'harbourline', 'meeting', 'Meeting room for 6', 6, 65, 'hour', true, 'meeting', 1, 4.9, 22, [9, 10, 14], { description: 'A glass-walled room with a 55-inch screen, video-call camera and a whiteboard wall.' }),
  S('hl-m12', 'harbourline', 'meeting', 'Boardroom for 12', 12, 140, 'hour', true, 'meeting', 2, 4.8, 9, [13, 14, 15], { description: 'Long table for twelve, screen at one end, blinds for presentations.' }),
  S('hl-o4', 'harbourline', 'office', 'Private office for 4', 4, 2400, 'month', false, 'office', 3, 4.7, 6, [], { description: 'A lockable furnished office for four, month to month, with access to the floor and meeting credits.' }),

  S('fd-m4', 'foundry', 'meeting', 'Meeting room for 4', 4, 48, 'hour', true, 'meeting', 2, 4.9, 31, [11, 12], { description: 'A small room with a round table and good light, ideal for one-to-ones and interviews.' }),
  S('fd-m10', 'foundry', 'meeting', 'Workshop room for 10', 10, 120, 'hour', true, 'meeting', 0, 4.9, 18, [9, 10, 11], { description: 'Movable tables, two whiteboards and a screen. Catering can be added.' }),
  S('fd-e40', 'foundry', 'event', 'Event space for 40', 40, 320, 'hour', false, 'event', 1, 5.0, 7, [], { openFrom: 9, openTo: 21, description: 'The main workshop floor for talks, launches and team days.' }),

  S('ng-o2', 'northgate', 'office', 'Private office for 2', 2, 1650, 'month', false, 'office', 1, 4.7, 12, [], { description: 'A furnished office for two with a city view, month to month.' }),
  S('ng-o8', 'northgate', 'office', 'Team office for 8', 8, 5900, 'month', false, 'office', 2, 4.6, 5, [], { description: 'Corner office for eight with its own small meeting table.' }),
  S('ng-m8', 'northgate', 'meeting', 'Meeting room for 8', 8, 95, 'hour', true, 'meeting', 3, 4.8, 14, [10, 15, 16], { description: 'Quiet meeting room with a view and a video-call screen.' }),

  S('lk-pass', 'larkspur', 'desk', 'Day pass', 1, 30, 'day', true, 'library', 2, 4.6, 29, [], { openFrom: 8, openTo: 18, description: 'A seat at the long tables or in the garden room for the day.' }),
  S('lk-m6', 'larkspur', 'meeting', 'Meeting room for 6', 6, 40, 'hour', true, 'meeting', 0, 4.5, 11, [12, 13], { description: 'Upstairs room with a big table and a garden view.' }),

  S('p9-e80', 'pier9', 'event', 'Workshop floor for 80', 80, 480, 'hour', false, 'event', 3, 4.9, 15, [], { openFrom: 8, openTo: 22, description: 'An open waterfront room for offsites and workshops, with staging and sound.' }),
  S('p9-m12', 'pier9', 'meeting', 'Breakout room for 12', 12, 110, 'hour', true, 'meeting', 1, 4.8, 9, [9, 10], { openFrom: 8, openTo: 20, description: 'A breakout room with water views and a large screen.' }),

  S('cl-o4', 'copperline', 'office', 'Private office for 4', 4, 2100, 'month', false, 'office', 0, 4.5, 8, [], { description: 'Furnished office for four with storage and a window.' }),
  S('cl-o12', 'copperline', 'office', 'Team office for 12', 12, 7200, 'month', false, 'office', 1, 4.4, 3, [], { description: 'A large team office with two meeting rooms nearby.' }),

  S('gw-m4', 'greenwich', 'meeting', 'Study room for 4', 4, 0, 'hour', true, 'library', 1, 4.4, 58, [11, 12, 15], { openFrom: 10, openTo: 18, description: 'A quiet study room at the library. Free for program members.' }),
  S('gw-m10', 'greenwich', 'meeting', 'Community room for 10', 10, 0, 'hour', true, 'library', 3, 4.3, 21, [14, 15, 16], { openFrom: 10, openTo: 18, description: 'A larger room for group sessions. Free for program members.' }),

  S('at-pass', 'atlas', 'desk', 'Day pass', 1, 55, 'day', true, 'lounge', 1, 4.7, 140, [], { openFrom: 6, openTo: 22, description: 'Any open seat across three floors, café included.' }),
  S('at-desk', 'atlas', 'desk', 'Dedicated desk', 1, 450, 'month', true, 'desks', 3, 4.6, 19, [], { description: 'Your own desk with a locker, month to month.' }),
  S('at-m6', 'atlas', 'meeting', 'Meeting room for 6', 6, 75, 'hour', true, 'meeting', 2, 4.8, 33, [9, 13, 14], { openFrom: 7, openTo: 21, description: 'Bright room with a screen and whiteboard on the second floor.' }),
  S('at-m16', 'atlas', 'meeting', 'Boardroom for 16', 16, 180, 'hour', true, 'meeting', 0, 4.9, 12, [10, 11], { openFrom: 7, openTo: 21, description: 'The top-floor boardroom, with a city view and full video kit.' }),

  S('ss-pass', 'sunset', 'desk', 'Day pass', 1, 25, 'day', true, 'library', 0, 4.6, 21, [], { description: 'A desk for the day near the park.' }),
  S('ss-m4', 'sunset', 'meeting', 'Meeting room for 4', 4, 35, 'hour', true, 'meeting', 3, 4.5, 6, [10], { description: 'A small meeting room with a screen.' }),

  S('by-o6', 'brannan', 'office', 'Team suite for 6', 6, 3800, 'month', false, 'office', 2, 4.8, 4, [], { description: 'A team suite with its own meeting room and kitchen access.' }),
  S('by-m8', 'brannan', 'meeting', 'Meeting room for 8', 8, 70, 'hour', true, 'meeting', 1, 4.7, 8, [12, 16], { description: 'Warehouse meeting room with big windows and a long table.' }),
];

export const venueOf = (s: Space) => VENUES.find(v => v.id === s.venueId)!;
export const spaceById = (id: string) => SPACES.find(s => s.id === id);

// Member and company
export const MEMBER = { first: 'Alex', last: 'Rivera', initials: 'AR', email: 'alex.rivera@northwindlabs.example', team: 'Product design', office: 'Northwind Labs HQ, Mid Market' };
export const COMPANY = { name: 'Northwind Labs', budget: 400, spentBefore: 49, approver: 'Morgan Lee' };

export interface Person { id: string; name: string; initials: string; team: string; }
export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Priya Shah', initials: 'PS', team: 'Engineering' },
  { id: 'p2', name: 'Tom Becker', initials: 'TB', team: 'Product design' },
  { id: 'p3', name: 'Ana Duarte', initials: 'AD', team: 'Sales' },
  { id: 'p4', name: 'Kofi Mensah', initials: 'KM', team: 'Engineering' },
  { id: 'p5', name: 'Lena Novak', initials: 'LN', team: 'Finance' },
  { id: 'p6', name: 'Morgan Lee', initials: 'ML', team: 'Product design' },
];

export interface TeamPlan { personId: string; day: string; spaceId: string; from: number; to: number; }
export const TEAM_WEEK: TeamPlan[] = [
  { personId: 'p1', day: 'Fri, Dec 11', spaceId: 'hl-pass', from: 9, to: 17 },
  { personId: 'p2', day: 'Fri, Dec 11', spaceId: 'hl-pass', from: 10, to: 16 },
  { personId: 'p3', day: 'Mon, Dec 14', spaceId: 'at-pass', from: 9, to: 17 },
  { personId: 'p4', day: 'Tue, Dec 15', spaceId: 'lk-pass', from: 9, to: 15 },
  { personId: 'p6', day: 'Tue, Dec 15', spaceId: 'fd-m4', from: 13, to: 15 },
  { personId: 'p5', day: 'Wed, Dec 16', spaceId: 'at-pass', from: 8, to: 16 },
];

export interface Activity { personId: string; when: string; text: string; spaceId: string; following: boolean; mine?: boolean; }
export const ACTIVITY: Activity[] = [
  { personId: 'p1', when: 'Dec 9', text: 'booked a day pass for Friday', spaceId: 'hl-pass', following: true },
  { personId: 'p6', when: 'Dec 8', text: 'worked from', spaceId: 'fd-m4', following: true },
  { personId: 'p3', when: 'Dec 8', text: 'rated 5 stars', spaceId: 'at-pass', following: false },
  { personId: 'p4', when: 'Dec 7', text: 'saved to Collections', spaceId: 'lk-pass', following: true },
  { personId: 'p5', when: 'Dec 4', text: 'worked from', spaceId: 'at-pass', following: false },
];

export interface Review { name: string; when: string; rating: number; text: string; spaceId: string; }
export const REVIEWS: Review[] = [
  { name: 'Tom B.', when: 'Nov 20', rating: 5, text: 'Quiet, good coffee and the booth was free whenever I needed a call.', spaceId: 'hl-pass' },
  { name: 'Priya S.', when: 'Nov 6', rating: 5, text: 'Easy check-in and the screen worked first time.', spaceId: 'hl-m6' },
  { name: 'Kofi M.', when: 'Oct 28', rating: 4, text: 'Great light. It gets busy after lunch, so book a booth early.', spaceId: 'hl-pass' },
  { name: 'Ana D.', when: 'Oct 14', rating: 5, text: 'Our team day went smoothly. The host set up the room before we arrived.', spaceId: 'fd-m10' },
];

export interface Booking {
  id: string; spaceId: string; date: string; dateLabel: string; from: number; to: number; people: number;
  total: number; status: 'Confirmed' | 'Requested' | 'Completed' | 'Cancelled'; visible: boolean; note?: string;
}

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 'b-301', spaceId: 'fd-m4', date: '2026-12-15', dateLabel: 'Tue, Dec 15', from: 13, to: 15, people: 3, total: 96, status: 'Confirmed', visible: true },
  { id: 'b-288', spaceId: 'at-pass', date: '2026-11-24', dateLabel: 'Tue, Nov 24', from: 9, to: 17, people: 1, total: 55, status: 'Completed', visible: true },
  { id: 'b-276', spaceId: 'hl-m6', date: '2026-11-17', dateLabel: 'Tue, Nov 17', from: 10, to: 11, people: 4, total: 65, status: 'Completed', visible: true },
  { id: 'b-262', spaceId: 'lk-pass', date: '2026-11-05', dateLabel: 'Thu, Nov 5', from: 9, to: 17, people: 1, total: 30, status: 'Completed', visible: false },
  { id: 'b-251', spaceId: 'gw-m4', date: '2026-10-22', dateLabel: 'Thu, Oct 22', from: 14, to: 16, people: 2, total: 0, status: 'Cancelled', visible: false },
  { id: 'b-240', spaceId: 'ss-pass', date: '2026-10-09', dateLabel: 'Fri, Oct 9', from: 9, to: 17, people: 1, total: 25, status: 'Completed', visible: true },
];

export interface Collection { id: string; name: string; spaceIds: string[]; shared: string[]; note: string; }
export const INITIAL_COLLECTIONS: Collection[] = [
  { id: 'c-saved', name: 'Saved', spaceIds: ['hl-pass', 'fd-m4', 'at-m6'], shared: [], note: 'Spaces you save with the heart' },
  { id: 'c-offsite', name: 'Q1 offsite options', spaceIds: ['p9-e80', 'fd-e40', 'at-m16', 'hl-m12'], shared: ['p6', 'p3'], note: 'Shared with Morgan and Ana' },
  { id: 'c-west', name: 'Near home', spaceIds: ['ss-pass', 'lk-pass'], shared: [], note: 'Only you' },
  { id: 'c-team', name: 'Design team days', spaceIds: ['hl-m6', 'lk-m6', 'by-m8'], shared: ['p2', 'p6'], note: 'Shared with Tom and Morgan' },
];

export interface Message { from: 'me' | 'them'; text: string; at: string; }
export interface Thread { id: string; who: string; venueId: string; subject: string; bookingId?: string; unread: boolean; messages: Message[]; }
export const INITIAL_THREADS: Thread[] = [
  { id: 't1', who: 'Marisol Vega', venueId: 'foundry', subject: 'Meeting room for 4 · Tue, Dec 15', bookingId: 'b-301', unread: true, messages: [
    { from: 'me', text: 'Hi, could we have a screen with HDMI in the room on Tuesday?', at: 'Dec 9, 4:12 PM' },
    { from: 'them', text: 'Of course. The room has a 55-inch screen with HDMI and USB-C. Ask at the front desk for the clicker.', at: 'Dec 9, 4:40 PM' },
  ] },
  { id: 't2', who: 'Hana Ito', venueId: 'atlas', subject: 'Day pass · Tue, Nov 24', bookingId: 'b-288', unread: false, messages: [
    { from: 'me', text: 'Is there somewhere to leave a bike?', at: 'Nov 23, 9:02 AM' },
    { from: 'them', text: 'Yes, there is a bike room in the basement. Show your booking at reception for the code.', at: 'Nov 23, 9:30 AM' },
  ] },
  { id: 't3', who: 'LiquidSpace support', venueId: '', subject: 'Your monthly budget', unread: false, messages: [
    { from: 'them', text: 'Northwind Labs gives you $400 a month for workspace. Bookings over that go to Morgan Lee for approval.', at: 'Nov 2, 10:00 AM' },
  ] },
];

// Helpers
export const money = (n: number) => n === 0 ? 'Free' : '$' + n.toLocaleString('en-US');
export const unitShort: Record<PriceUnit, string> = { hour: '/hour', day: '/day', month: '/month' };
export const priceLabel = (s: Space) => s.price === 0 ? 'Free' : money(s.price) + unitShort[s.unit];
export const hourLabel = (h: number) => {
  const hh = h % 24; const ap = hh < 12 ? 'AM' : 'PM'; const v = hh % 12 === 0 ? 12 : hh % 12;
  return `${v} ${ap}`;
};
export const rangeLabel = (a: number, b: number) => `${hourLabel(a)} to ${hourLabel(b)}`;
export const spaceTitle = (s: Space) => s.name;
export const DATES = [
  { value: '2026-12-11', label: 'Fri, Dec 11' },
  { value: '2026-12-14', label: 'Mon, Dec 14' },
  { value: '2026-12-15', label: 'Tue, Dec 15' },
  { value: '2026-12-16', label: 'Wed, Dec 16' },
  { value: '2026-12-17', label: 'Thu, Dec 17' },
  { value: '2026-12-18', label: 'Fri, Dec 18' },
];
export const dateLabel = (v: string) => DATES.find(d => d.value === v)?.label ?? v;

export function bookingCost(s: Space, from: number, to: number): number {
  if (s.price === 0) return 0;
  if (s.unit === 'hour') return s.price * Math.max(1, to - from);
  return s.price; // day pass or first month
}
