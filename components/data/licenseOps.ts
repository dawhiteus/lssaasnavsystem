// Payments and License Administrator tasks, derived from the License Tracker's licenses, so all three pages
// show the same agreements, amounts and dates. Dates are relative to today, like the licenses themselves.
import { LICENSE_REGISTRY, daysUntil, type RegistryLicense } from './licenseRegistry';
import { mockLicenses } from './trackerLicenses';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const firstOfMonth = (offset: number) => { const n = new Date(); return iso(new Date(n.getFullYear(), n.getMonth() + offset, 1)); };
const fromToday = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d); };
const fmt = (isoDate: string) => new Date(isoDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const money = (n: number) => '$' + n.toLocaleString('en-US');

const record = (licenseId: string): any => mockLicenses.find((l: any) => l.licenseId === licenseId);

/** License Tracker admins on the Teams page; they own license tasks. */
export const LICENSE_ADMINS = ['darren.toshi@teltech.com', 'drew.maclean@teltech.com'];

// ─── Payments ────────────────────────────────────────────────────────────────

export interface VenuePayment {
  id: number;
  city: string;
  type: string;
  address: string;
  operator: string;
  amountDue: number;
  dueDate: string;
  paymentMethod: string;
  licenseId: string;
  status: 'paid' | 'due_soon' | 'overdue';
  paymentInfo: string;
  /** Days until the license's term ends; null for auto-renewing licenses. */
  termDays: number | null;
}

/** This cycle's invoices that have not been paid. Boston's renewal decision is also overdue. */
const OVERDUE = new Set(['TT-2024-006', 'TT-2025-004']);
/** Leases and managed spaces bill mid-cycle, so their next invoice is still to come. */
const BILLED_NEXT_CYCLE = (l: RegistryLicense) => l.agreementType === 'Traditional Lease' || l.agreementType === 'Managed Space';

function paymentMethod(l: RegistryLicense) {
  if (l.agreementType === 'Virtual Office') return 'Corporate Card';
  if (['UK', 'NSW', 'ON'].includes(l.state)) return 'International Wire';
  return 'ACH Transfer';
}

/** One row per live license: its current monthly invoice. */
export const VENUE_PAYMENTS: VenuePayment[] = LICENSE_REGISTRY.map((l) => {
  const rec = record(l.licenseId);
  const status: VenuePayment['status'] = OVERDUE.has(l.licenseId) ? 'overdue' : BILLED_NEXT_CYCLE(l) ? 'due_soon' : 'paid';
  return {
    id: rec.id,
    city: l.city,
    type: l.agreementType,
    address: rec.address,
    operator: l.operator,
    amountDue: l.monthlyCost,
    dueDate: status === 'due_soon' ? firstOfMonth(1) : firstOfMonth(0),
    paymentMethod: paymentMethod(l),
    licenseId: l.licenseId,
    status,
    paymentInfo: l.agreementType === 'Traditional Lease' ? 'Monthly rent' : l.agreementType === 'Virtual Office' ? 'Monthly service fee' : 'Monthly license fee',
    termDays: l.termEnd ? daysUntil(l.termEnd) : null,
  };
});

// ─── License Administrator tasks ─────────────────────────────────────────────

export interface LicenseTask {
  id: string;
  licenseId: string;
  task: string;
  type: 'Operational' | 'Setup';
  trigger: string;
  action: string;
  dueDate: string;
  assignedTo: string;
  status: 'Open' | 'Completed';
  notes: { text: string; timestamp: string }[];
}

/** The Chicago license is being replaced: its requirement is in Execution in Transaction Manager. */
const REPLACING: Record<string, string> = { 'TT-2024-007': 'Chicago' };

function buildTasks(): LicenseTask[] {
  const out: LicenseTask[] = [];
  const add = (t: Omit<LicenseTask, 'id' | 'notes'>) => out.push({ ...t, id: String(out.length + 1), notes: [] });

  for (const l of LICENSE_REGISTRY) {
    const rvm = String(record(l.licenseId)?.marketRateComparison ?? '');
    const above = /^\+(\d+)%$/.exec(rvm);
    const rateNote = above && Number(above[1]) >= 10 ? `; rate ${rvm} vs market` : '';
    if (!l.noticeDate) continue;
    const d = daysUntil(l.noticeDate);
    const vo = l.agreementType === 'Virtual Office';
    if (REPLACING[l.licenseId]) {
      add({ licenseId: l.licenseId, task: `Sign replacement license — ${l.city}`, type: 'Operational',
        trigger: `${REPLACING[l.licenseId]} requirement is in Execution; ${l.operator} term ends ${fmt(l.termEnd)}`,
        action: 'Sign', dueDate: l.termEnd, assignedTo: LICENSE_ADMINS[0], status: 'Open' });
    } else if (d < 0) {
      add({ licenseId: l.licenseId, task: `Renewal decision overdue — ${l.city}`, type: 'Operational',
        trigger: `Notice date passed ${fmt(l.noticeDate)}; term ends ${fmt(l.termEnd)}${rateNote}`,
        action: 'Decide', dueDate: l.noticeDate, assignedTo: LICENSE_ADMINS[0], status: 'Open' });
    } else if (d <= 90) {
      add({ licenseId: l.licenseId, task: vo ? `Renew or cancel virtual office — ${l.city}` : `Renewal decision — ${l.city}`, type: 'Operational',
        trigger: `Notice date ${fmt(l.noticeDate)} (${l.notificationPeriod}); term ends ${fmt(l.termEnd)}${rateNote}`,
        action: 'Decide', dueDate: l.noticeDate, assignedTo: LICENSE_ADMINS[d <= 30 ? 0 : 1], status: 'Open' });
    } else if (rateNote) {
      add({ licenseId: l.licenseId, task: `Rate review — ${l.city}`, type: 'Operational',
        trigger: `Rate ${rvm} vs market; notice date ${fmt(l.noticeDate)}`,
        action: 'Negotiate', dueDate: '', assignedTo: LICENSE_ADMINS[1], status: 'Open' });
    }
  }

  for (const p of VENUE_PAYMENTS.filter((x) => x.status === 'overdue')) {
    add({ licenseId: p.licenseId, task: `Pay overdue invoice — ${p.city}`, type: 'Operational',
      trigger: `${money(p.amountDue)} ${p.paymentInfo.toLowerCase()} to ${p.operator}, due ${fmt(p.dueDate)}`,
      action: 'Pay', dueDate: p.dueDate, assignedTo: LICENSE_ADMINS[1], status: 'Open' });
  }

  // New managed spaces need setting up for members; the older one is done.
  for (const l of LICENSE_REGISTRY.filter((x) => x.agreementType === 'Managed Space')) {
    const start = record(l.licenseId).startDate as string;
    const recent = daysUntil(start) > -90;
    add({ licenseId: l.licenseId, task: `Set up new managed space — ${l.city}`, type: 'Setup',
      trigger: `${l.operator} managed space started ${fmt(start)}; add it to Locations and invite the team`,
      action: 'Set up', dueDate: recent ? fromToday(10) : start, assignedTo: LICENSE_ADMINS[1], status: recent ? 'Open' : 'Completed' });
  }
  return out;
}

export const LICENSE_TASKS: LicenseTask[] = buildTasks();
