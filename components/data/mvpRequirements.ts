// Requirements data mirroring what the MVP currently shows.
// Kept separate from the legacy BrokerFlow SAMPLE_DEALS.

export interface MvpCollection {
  name: string;
  totalSpaces: number;
  location: string;
  locationSpaces: number;
  budgetLabel: string;
  budgetSpaces: number;
  peopleLabel: string;
  peopleSpaces: number;
  /** One plain line when the fit is poor, e.g. "5 spaces added, none in Denver." */
  note?: string;
  saved: number;
  shortlisted: number;
  updated: string;
  /** Link to the Collection in LiquidSpace (collections are managed there, not in TM). */
  url?: string;
}

export interface RequirementNote {
  author: string;
  date: string;
  text: string;
}

export const STAGES = ['Intake', 'Evaluation', 'Proposal', 'Contracting', 'Execution'] as const;

export const ASSIGNEES = ['Unassigned', 'Brent Trebels', 'David White', 'Create Collection Agent', 'Assess Collection Agent'];

export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface WorkflowTask {
  id: string;
  stage: string;
  name: string;
  description: string;
  status: TaskStatus;
  assignee: string;
  dueDate: string;
  dependsOn: string;
  /** Notes retained on the task, e.g. agent output or an assessment. */
  output?: string;
}

const T = (stage: string, name: string, description: string, status: TaskStatus = 'Not Started'): WorkflowTask => ({
  id: `${stage}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  stage, name, description, status, assignee: '', dueDate: '', dependsOn: '',
});

/** Default MVP task set; Intake is complete when the requirement is past Intake. */
export function defaultTasks(currentStage: string): WorkflowTask[] {
  const introDone: TaskStatus = currentStage === 'Intake' ? 'Not Started' : 'Completed';
  return [
    T('Intake', 'Requirement intake', 'Define business and commercial requirements', introDone),
    T('Evaluation', 'Create Collection', 'Build Compliant Collection and Confirm Availability'),
    T('Evaluation', 'Assess Collection', 'Evaluate Collection Against Requirement Criteria'),
    T('Evaluation', 'Shortlist', 'Evaluate Alternatives and Recommend Shortlist'),
    T('Evaluation', 'Tour', 'Coordinate and Document Tour Evaluations'),
    T('Proposal', 'Review proposal(s)', 'Compare Proposals and Identify Negotiation Targets'),
    T('Proposal', 'Site selection', 'Select Final Space Option and Notify Stakeholders'),
    T('Contracting', 'Legal review', 'Manage Agreement Routing and Legal Risk Resolution'),
    T('Execution', 'Contract execution', 'Complete Document Finalization and Approval Process'),
    T('Execution', 'Onboarding', 'Prepare and Distribute Venue Onboarding Manual'),
    T('Execution', 'License Administration', 'Validate Closure Documents and Confirm Operational Handoff'),
  ];
}

export type MemberType = 'Unknown' | 'Internal' | 'External' | 'Agent';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string; // MVP enum value, e.g. 'RequirementsLead'
  type: MemberType;
  organization: string;
  phone: string;
  description?: string;
  /** Agents display the task they own instead of a role label. */
  taskLabel?: string;
}

export function defaultTeam(): TeamMember[] {
  return [
    { id: 'm-brent', name: 'Brent Trebels', email: 'brent@liquidspace.com', role: 'RequirementsLead', type: 'Internal', organization: 'LiquidSpace', phone: '' },
    {
      id: 'm-assess', name: 'Collection Assessment Agent', email: 'assessment.agent@ai.liquidspace.com', role: 'CollectionEvaluationAgent',
      type: 'Agent', organization: 'LiquidSpace AI', phone: '', taskLabel: 'Assess collection',
      description: "A Requirement-aware lens layered on top of LiquidSpace's existing recommendations. Answers: how well does this specific collection satisfy this specific requirement? Evaluates each space across five dimensions — location proximity, space type, size and capacity, budget, and term. Runs automatically after sourcing completes, and re-triggers when requirement fields are edited.",
    },
    {
      id: 'm-sourcing', name: 'Market Sourcing Agent', email: 'sourcing.agent@ai.liquidspace.com', role: 'MarketplaceSearchAgent',
      type: 'Agent', organization: 'LiquidSpace AI', phone: '', taskLabel: 'Build collection',
      description: 'Searches the LiquidSpace marketplace and builds a comprehensive first-pass candidate set — not a curated shortlist. Its purpose is to give the Collection Assessment Agent and human reviewers a full option set to work from. After this task completes, the Collection Assessment Agent runs automatically and the Collection tab becomes visible on the requirement.',
    },
    {
      id: 'm-intake', name: 'Requirement Agent', email: 'requirements.agent@ai.liquidspace.com', role: 'RequirementsAgent',
      type: 'Agent', organization: 'LiquidSpace AI', phone: '', taskLabel: 'Structure requirement',
      description: 'Convert natural language descriptions, uploaded briefs, or reference spaces into structured requirement drafts.',
    },
  ];
}

export interface RequirementDocument {
  id: string;
  name: string;
  sizeBytes: number;
  uploadedAt: string; // display date
  /** Object URL for files uploaded this session (enables Download). */
  url?: string;
}

export type TimelineEventType = 'created' | 'team' | 'collection' | 'task' | 'document' | 'update' | 'note';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description: string;
  date: string; // display date
  actor: string;
}

export const CURRENT_USER_EMAIL = 'david@liquidspace.com';

export interface FieldProvenance {
  kind: 'source' | 'license' | 'suggested';
  note: string;
  /** The customer gave this as approximate ("about 20"). */
  approx?: boolean;
  /** The customer gave this as a target or wish, not a commitment. */
  target?: boolean;
}

/** Fields required before a requirement can be Active. A Draft only needs a name. */
export const ACTIVE_REQUIRED = ['company', 'name', 'location', 'capacity', 'startDate', 'termLength', 'budget'] as const;
export const ACTIVE_REQUIRED_LABEL: Record<string, string> = {
  company: 'Company', name: 'Requirement Name', location: 'Location', capacity: 'Capacity / Headcount',
  startDate: 'Start Date', termLength: 'Term Length', budget: 'Budget',
};

export interface RequirementDetails {
  dealId: string;
  createdDate: string; // ISO
  location: string;
  capacity: string;
  size: string;
  workspaceType: string;
  configuration: string;
  programNeeds: string;
  amenityNeeds: string;
  otherFunctional: string;
  startDate: string; // ISO or ''
  termLength: string;
  closeDate: string;
  otherCommercial: string;
  notes: RequirementNote[];
  tasks: WorkflowTask[];
  team: TeamMember[];
  documents: RequirementDocument[];
  events: TimelineEvent[];
  /** Which fields the Requirement Agent filled, and where from. Cleared per field when Sales edits it. */
  provenance?: Record<string, FieldProvenance>;
  /** The original customer input and the agent's follow-up questions, kept with the requirement. */
  intake?: {
    sourceText: string;
    /** Critical questions: what sourcing needs. */
    questions: string[];
    /** Useful to know, but sourcing can proceed without them. */
    useful?: string[];
    /** Which field each question is about, so answering the field closes the question. */
    fieldOfQuestion?: Record<string, string>;
    /** Context the customer gave that has no field of its own. */
    notes?: string[];
    licenseId?: string;
    /** The customer's name, used for the greeting and the missing-details Task. */
    contact?: string;
  };
}

export const EMPTY_DETAILS: RequirementDetails = {
  dealId: '', createdDate: '', location: '', capacity: '', size: '', workspaceType: '', configuration: '',
  programNeeds: '', amenityNeeds: '', otherFunctional: '', startDate: '', termLength: '0', closeDate: '',
  otherCommercial: '', notes: [], tasks: [], team: [], documents: [], events: [],
};

export interface MvpRequirement {
  id: string;
  name: string;
  company: string;
  status: 'Active' | 'Draft' | 'Executed' | 'Archived';
  stage: string;
  /** null = not provided (e.g. an incomplete Draft). */
  budget: number | null;
  city: string;
  lastUpdated: string; // ISO date
  agentTasks: number;
  /** null = no collection created yet; the table shows a Create Collection action. */
  collection: MvpCollection | null;
  details: RequirementDetails;
  /** Set when the requirement was created by Workplace Strategist (Hub Locator). */
  origin?: RequirementOrigin;
}

export interface RequirementOrigin {
  source: string;
  reqId: string;
  backUrl?: string;
  /** False until the user opens the requirement; drives the "new" highlight. */
  seen: boolean;
  summary: string[];
}

/** A date a fixed number of days from today, so the demo always has dates to act on. */
const fromToday = (days: number) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const shortDate = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
/** Default tasks with every earlier stage complete, and the first `doneHere` tasks of the current stage complete. */
function tasksAt(stage: string, doneHere: number): WorkflowTask[] {
  const at = STAGES.indexOf(stage as typeof STAGES[number]);
  let n = 0;
  return defaultTasks(stage).map((t) => {
    const i = STAGES.indexOf(t.stage as typeof STAGES[number]);
    if (i < at) return { ...t, status: 'Completed' as const };
    if (i === at && n < doneHere) { n++; return { ...t, status: 'Completed' as const }; }
    return t;
  });
}

export const MVP_REQUIREMENTS: MvpRequirement[] = [
  {
    id: 'req-lisbon',
    name: 'Lisbon',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Evaluation',
    budget: 0,
    city: 'Lisbon',
    lastUpdated: '2026-09-22',
    agentTasks: 1,
    collection: {
      name: 'Lisbon Collection',
      url: 'https://liquidspace.com/collections/573e59b5-7b3f-43cb-a0f1-e8d341902c4c',
      totalSpaces: 6,
      location: 'In Lisbon, Portugal',
      locationSpaces: 0,
      budgetLabel: 'Within $0/mo',
      budgetSpaces: 0,
      peopleLabel: 'For 4-6 people',
      peopleSpaces: 0,
      saved: 2,
      shortlisted: 4,
      updated: 'Sep 22, 2026',
    },
    details: {
      ...EMPTY_DETAILS,
      createdDate: '2026-08-25',
      location: 'Lisbon',
      capacity: '5',
      size: '375',
      configuration: 'Single space',
      tasks: defaultTasks('Evaluation'),
      team: defaultTeam(),
      events: [
        { id: 'e1', type: 'created', title: 'Requirement Created', description: 'Lisbon requirement created for Tel Tech', date: 'Aug 25, 2026', actor: 'brent@liquidspace.com' },
        { id: 'e2', type: 'team', title: 'Team Member Added', description: 'Brent Trebels added to the requirement team.', date: 'Aug 25, 2026', actor: 'brent@liquidspace.com' },
        { id: 'e3', type: 'collection', title: 'Collection Created', description: 'Lisbon Collection collection created for Lisbon requirement.', date: 'Aug 25, 2026', actor: 'david@liquidspace.com' },
        { id: 'e4', type: 'task', title: 'Task Updated', description: "'Requirement intake' updated in Intake: Status was changed from Not Started to Completed", date: 'Sep 22, 2026', actor: 'david@liquidspace.com' },
      ],
      notes: [
        {
          author: 'Brent Trebels',
          date: 'Aug 25, 2026',
          text: 'Start Date: October 1, 2026 Location: Lisbon - Saldanha & Entrecampos areas preferred Term Length: 12 months Headcount: 5 people Configuration: One private office for 5 people/workstations',
        },
      ],
    },
  },
  {
    id: 'req-test',
    name: 'Test',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Evaluation',
    budget: 0,
    city: 'Test',
    lastUpdated: '2026-09-22',
    agentTasks: 0,
    collection: {
      name: 'Test Collection',
      url: 'https://liquidspace.com/collections/30857d7f-f151-48ee-97b1-100e2cd20b92',
      totalSpaces: 0,
      location: 'In Test',
      locationSpaces: 0,
      budgetLabel: 'Within $0/mo',
      budgetSpaces: 0,
      peopleLabel: 'For 1-1 people',
      peopleSpaces: 0,
      saved: 0,
      shortlisted: 0,
      updated: 'Sep 22, 2026',
    },
    details: { ...EMPTY_DETAILS, createdDate: '2026-09-22', location: 'Test', tasks: defaultTasks('Evaluation'), team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Test requirement created for Tel Tech', date: 'Sep 22, 2026', actor: 'david@liquidspace.com' }] },
  },
  {
    id: 'req-austin',
    name: 'Austin',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Intake',
    budget: 9000,
    city: 'Austin',
    lastUpdated: '2026-10-15',
    agentTasks: 0,
    collection: {
      name: 'Austin Collection',
      url: 'https://liquidspace.com/collections/43b4f500-e474-4b36-b303-9f875980c51e',
      totalSpaces: 8,
      location: 'In Austin, TX',
      locationSpaces: 8,
      budgetLabel: 'Within $9,000/mo',
      budgetSpaces: 6,
      peopleLabel: 'For 8-14 people',
      peopleSpaces: 0,
      saved: 8,
      shortlisted: 0,
      updated: 'Nov 4, 2026',
    },
    details: {
      ...EMPTY_DETAILS, createdDate: '2026-10-15', location: 'Austin', capacity: '10', startDate: '2027-03-01', termLength: '12',
      tasks: defaultTasks('Intake'), team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Austin requirement created for Tel Tech', date: 'Oct 15, 2026', actor: 'david@liquidspace.com' }],
    },
  },
  {
    id: 'req-test-draft',
    name: 'Test',
    company: 'Tel Tech',
    status: 'Draft',
    stage: 'Intake',
    budget: 5000,
    city: '',
    lastUpdated: '2026-10-15',
    agentTasks: 0,
    collection: null,
    details: {
      ...EMPTY_DETAILS, createdDate: '2026-10-15',
      tasks: defaultTasks('Intake'), team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Draft Created', description: 'Test draft created for Tel Tech', date: 'Oct 15, 2026', actor: 'david@liquidspace.com' }],
    },
  },
  {
    id: 'req-nyc',
    name: 'New York',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Intake',
    budget: 45000,
    city: 'New York',
    lastUpdated: '2026-10-12',
    agentTasks: 0,
    collection: null,
    details: {
      ...EMPTY_DETAILS,
      createdDate: '2026-10-12',
      location: 'New York, NY',
      capacity: '40',
      size: '8500',
      workspaceType: 'Private Office',
      programNeeds: 'Private offices for 12 partners, 2 meeting rooms, and an open area for 20 analysts.',
      amenityNeeds: 'Staffed reception, secure badge access, and bookable phone booths.',
      configuration: 'Single space',
      otherFunctional: 'Midtown or Financial District preferred.',
      startDate: '2027-01-15',
      termLength: '24',
      closeDate: '2026-11-30',
      otherCommercial: 'Open to a 12-month extension option.',
      tasks: defaultTasks('Intake'),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'New York requirement created for Tel Tech', date: 'Oct 12, 2026', actor: 'brent@liquidspace.com' }],
    },
  },
  {
    id: 'req-dallas',
    name: 'Dallas',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Intake',
    budget: 28000,
    city: 'Dallas',
    lastUpdated: '2026-10-09',
    agentTasks: 0,
    collection: null,
    details: {
      ...EMPTY_DETAILS,
      createdDate: '2026-10-09',
      location: 'Dallas, TX',
      capacity: '22',
      size: '4200',
      workspaceType: 'Office Suite',
      programNeeds: 'Open workstations for 16, 2 team rooms, and a kitchen/pantry.',
      amenityNeeds: 'On-site parking and 24/7 access.',
      configuration: 'Single space',
      otherFunctional: '',
      startDate: '2027-03-01',
      termLength: '18',
      closeDate: '2027-01-15',
      otherCommercial: 'Landlord-provided furniture preferred.',
      tasks: defaultTasks('Intake'),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Dallas requirement created for Tel Tech', date: 'Oct 9, 2026', actor: 'brent@liquidspace.com' }],
    },
  },
  {
    id: 'req-minneapolis',
    name: 'Minneapolis',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Intake',
    budget: 12500,
    city: 'Minneapolis',
    lastUpdated: '2026-10-05',
    agentTasks: 0,
    collection: {
      name: 'Minneapolis Collection',
      url: 'https://liquidspace.com/collections/c9004465-1786-4ecf-a5bf-199d72cb4e6a',
      totalSpaces: 8,
      location: 'In Minneapolis, MN',
      locationSpaces: 8,
      budgetLabel: 'Within $12,500/mo',
      budgetSpaces: 7,
      peopleLabel: 'For 24-42 people',
      peopleSpaces: 1,
      saved: 8,
      shortlisted: 0,
      updated: 'Nov 4, 2026',
    },
    details: {
      ...EMPTY_DETAILS,
      createdDate: '2026-10-05',
      location: 'Minneapolis, MN',
      capacity: '30',
      size: '5600',
      workspaceType: 'Team Office',
      programNeeds: 'Team suites for 4 squads, 3 meeting rooms, and a collaboration lounge.',
      amenityNeeds: 'Bike storage, kitchen/pantry, and AV-equipped meeting rooms.',
      configuration: 'Single space',
      otherFunctional: 'Near transit.',
      startDate: '2027-04-01',
      termLength: '12',
      closeDate: '2027-02-01',
      otherCommercial: '',
      tasks: defaultTasks('Intake'),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Minneapolis requirement created for Tel Tech', date: 'Oct 5, 2026', actor: 'brent@liquidspace.com' }],
    },
  },
  // Later-stage requirements, so the board shows a full pipeline. Each links a real collection in the demo account.
  {
    id: 'req-denver',
    name: 'Denver Hub',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Proposal',
    budget: 6000,
    city: 'Denver',
    lastUpdated: fromToday(-2),
    agentTasks: 2,
    collection: {
      name: 'Denver Hub Collection',
      url: 'https://liquidspace.com/collections/44f4f9b4-9e80-4abc-a97a-cec2baa5ea99',
      totalSpaces: 5,
      location: 'In Denver, CO',
      locationSpaces: 5,
      budgetLabel: 'Within $6,000/mo',
      budgetSpaces: 3,
      peopleLabel: 'For 5-8 people',
      peopleSpaces: 3,
      saved: 3,
      shortlisted: 2,
      updated: shortDate(fromToday(-9)),
    },
    details: {
      ...EMPTY_DETAILS,
      createdDate: fromToday(-48),
      location: 'Denver, CO',
      capacity: '6',
      size: '900',
      workspaceType: 'Private Office',
      configuration: 'Single space',
      otherFunctional: 'Near Union Station.',
      startDate: fromToday(52),
      termLength: '12',
      closeDate: fromToday(26),
      tasks: tasksAt('Proposal', 1),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Denver Hub requirement created for Tel Tech', date: shortDate(fromToday(-48)), actor: 'brent@liquidspace.com' }],
    },
  },
  {
    id: 'req-porto',
    name: 'Porto',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Contracting',
    budget: 6000,
    city: 'Porto',
    lastUpdated: fromToday(-1),
    agentTasks: 2,
    collection: {
      name: 'Porto Collection',
      url: 'https://liquidspace.com/collections/85361f6e-0113-4954-a782-54c933b5155c',
      totalSpaces: 3,
      location: 'In Porto, Portugal',
      locationSpaces: 3,
      budgetLabel: 'Within $6,000/mo',
      budgetSpaces: 2,
      peopleLabel: 'For 12-21 people',
      peopleSpaces: 2,
      saved: 3,
      shortlisted: 1,
      updated: shortDate(fromToday(-20)),
    },
    details: {
      ...EMPTY_DETAILS,
      createdDate: fromToday(-75),
      location: 'Porto, Portugal',
      capacity: '15',
      size: '2000',
      workspaceType: 'Team Office',
      configuration: 'Single space',
      startDate: fromToday(38),
      termLength: '24',
      closeDate: fromToday(12),
      tasks: tasksAt('Contracting', 0),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Porto requirement created for Tel Tech', date: shortDate(fromToday(-75)), actor: 'brent@liquidspace.com' }],
    },
  },
  {
    id: 'req-chicago',
    name: 'Chicago',
    company: 'Tel Tech',
    status: 'Active',
    stage: 'Execution',
    budget: 19000,
    city: 'Chicago',
    lastUpdated: fromToday(0),
    agentTasks: 2,
    collection: {
      name: 'Chicago Collection',
      url: 'https://liquidspace.com/collections/a09a0bd0-054b-4da8-89f0-ef9816a8c2fa',
      totalSpaces: 8,
      location: 'In Chicago, IL',
      locationSpaces: 8,
      budgetLabel: 'Within $19,000/mo',
      budgetSpaces: 6,
      peopleLabel: 'For 20-35 people',
      peopleSpaces: 4,
      saved: 6,
      shortlisted: 1,
      updated: shortDate(fromToday(-40)),
    },
    details: {
      ...EMPTY_DETAILS,
      createdDate: fromToday(-110),
      location: 'Chicago, IL',
      capacity: '25',
      size: '4800',
      workspaceType: 'Office Suite',
      configuration: 'Single space',
      otherFunctional: 'The Loop or West Loop.',
      startDate: fromToday(7),
      termLength: '24',
      closeDate: fromToday(-9),
      tasks: tasksAt('Execution', 1),
      team: defaultTeam(),
      events: [{ id: 'e1', type: 'created', title: 'Requirement Created', description: 'Chicago requirement created for Tel Tech', date: shortDate(fromToday(-110)), actor: 'brent@liquidspace.com' }],
    },
  },
];
