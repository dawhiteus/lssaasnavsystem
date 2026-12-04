// A license's collection lives on a renewal requirement linked to that license (details.intake.licenseId),
// so License Tracker and the Requirements page show and act on the same collection.
import { isISODate } from '../data/trackerLicenses';
import { CURRENT_USER_EMAIL, EMPTY_DETAILS, defaultTasks, defaultTeam, type MvpRequirement } from '../data/mvpRequirements';

/** The live (non-archived) requirement linked to a license, preferring one that already has a collection. */
export function requirementForLicense(rows: MvpRequirement[], licenseId: string): MvpRequirement | undefined {
  const linked = rows.filter((r) => r.details.intake?.licenseId === licenseId && r.status !== 'Archived');
  return linked.find((r) => r.collection) ?? linked[0];
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const shift = (isoDate: string, days: number) => { const d = new Date(isoDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return iso(d); };
const disp = (isoDate: string) => new Date(isoDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** A renewal requirement drafted from a tracker license. Not stored until its collection is created. */
export function renewalRequirementFrom(l: any): MvpRequirement {
  const today = iso(new Date());
  const dispToday = disp(today);
  const city = String(l.location || l.city || '').split(',')[0].trim();
  const company = String(l.customer || 'Tel Tech').replace(/\s+(Corporation|Corp\.?|Inc\.?)$/i, '');
  const fixed = isISODate(l.endDate);
  const notice = parseInt(String(l.notificationPeriod || ''), 10) || 0;
  const noticeDate = fixed ? shift(l.endDate, -notice) : '';
  // The renewal starts the day after the current term ends; a rolling licence is planned 60 days out.
  const startDate = fixed ? shift(l.endDate, 1) : shift(today, 60);
  const type = String(l.type || '');
  const workspaceType = type === 'Virtual Office' ? 'Virtual Office' : type === 'Traditional Lease' ? 'Office Suite' : 'Private Office';
  const sizeSf = Number(l.squareFootage) || parseInt(String(l.size || '').replace(/[^\d]/g, ''), 10) || 0;
  const renewal = `Renewal of license ${l.licenseId} · Incumbent: ${l.operator || '—'} · ${fixed ? `Term ends ${disp(l.endDate)}` : 'Auto-renews'}${noticeDate ? ` · Customer must decide by ${disp(noticeDate)}` : ''}`;
  return {
    id: `req-lic-${l.licenseId}-${Date.now()}`,
    name: `${city} Renewal`,
    company,
    status: 'Active',
    stage: 'Evaluation',
    budget: Number(l.cost) || null,
    city,
    lastUpdated: today,
    agentTasks: 0,
    collection: null,
    details: {
      ...EMPTY_DETAILS,
      createdDate: today,
      location: city,
      capacity: l.seats ? String(l.seats) : '',
      size: sizeSf ? String(sizeSf) : '',
      workspaceType,
      startDate,
      termLength: '12',
      closeDate: noticeDate,
      notes: [{ author: CURRENT_USER_EMAIL, date: dispToday, text: renewal }],
      tasks: defaultTasks('Evaluation'),
      team: defaultTeam(),
      events: [{ id: `e-${Date.now()}-lic`, type: 'created', title: 'Requirement Created', description: `${city} Renewal requirement created from license ${l.licenseId} in License Tracker`, date: dispToday, actor: CURRENT_USER_EMAIL }],
      intake: { sourceText: '', questions: [], licenseId: l.licenseId },
    },
  };
}
