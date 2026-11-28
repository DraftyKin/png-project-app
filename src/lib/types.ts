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
