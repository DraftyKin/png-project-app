export type Role = 'admin' | 'project_manager' | 'supervisor' | 'member' | 'subcontractor' | 'client';

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Company admin',
  project_manager: 'Project manager',
  supervisor: 'Supervisor',
  member: 'Team member',
  subcontractor: 'Subcontractor',
  client: 'Main contractor / client',
};

export type Company = { id: string; name: string; ipa_number: string | null; tin: string | null };

export type Project = {
  id: string;
  company_id: string;
  name: string;
  client: string | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  status: 'active' | 'on_hold' | 'complete';
  created_at: string;
};

export type DiaryEntry = {
  id: string;
  project_id: string;
  entry_date: string;
  weather: 'fine' | 'rain' | 'storm';
  workers: number;
  hours_each: number;
  plant: { machine: string; hours: number }[];
  issues: string | null;
  created_at: string;
  projects?: { name: string } | null;
};

export type CostCategory = 'materials' | 'plant' | 'labour' | 'subcontract' | 'other';
export const COST_LABEL: Record<CostCategory, string> = {
  materials: 'Materials',
  plant: 'Plant hire',
  labour: 'Labour',
  subcontract: 'Subcontract',
  other: 'Other',
};

export type Cost = {
  id: string;
  project_id: string;
  category: CostCategory;
  description: string;
  amount: number;
  cost_date: string;
  projects?: { name: string } | null;
};

export type TeamMember = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: Role;
  trade: string | null;
  is_subcontractor: boolean;
  subcontractor_company: string | null;
  insurance_expiry: string | null;
  recording_consent: boolean;
};

export type ProgrammeItem = {
  id: string;
  project_id: string;
  kind: 'task' | 'milestone';
  name: string;
  start_date: string;
  end_date: string;
  percent_complete: number;
  sort_order: number;
};

export type RiskRating = 'high' | 'medium' | 'low';
export type Risk = {
  id: string;
  project_id: string;
  ref: string | null;
  title: string;
  likelihood: 1 | 2 | 3;
  consequence: 1 | 2 | 3;
  rating: RiskRating;
  control: string | null;
  owner: string | null;
  review_date: string | null;
  status: 'open' | 'closed';
};
export const LIKELIHOOD = ['Unlikely', 'Possible', 'Likely'] as const;
export const CONSEQUENCE = ['Minor', 'Moderate', 'Major'] as const;

export type StakeholderLevel = 'manage_closely' | 'keep_satisfied' | 'keep_informed' | 'monitor';
export const LEVEL_LABEL: Record<StakeholderLevel, string> = {
  manage_closely: 'Manage closely',
  keep_satisfied: 'Keep satisfied',
  keep_informed: 'Keep informed',
  monitor: 'Monitor',
};
export type Stakeholder = {
  id: string;
  project_id: string;
  name: string;
  role: string | null;
  level: StakeholderLevel;
  phone: string | null;
  email: string | null;
  last_contact_date: string | null;
  last_contact_note: string | null;
  next_action: string | null;
  next_action_date: string | null;
};
export type ContactMethod = 'call' | 'meeting' | 'email' | 'whatsapp' | 'letter';
export const METHOD_LABEL: Record<ContactMethod, string> = { call: 'Call', meeting: 'Meeting', email: 'Email', whatsapp: 'WhatsApp', letter: 'Letter' };
export type StakeholderContact = {
  id: string;
  contact_date: string;
  method: ContactMethod;
  note: string;
  next_action: string | null;
  next_action_date: string | null;
};
