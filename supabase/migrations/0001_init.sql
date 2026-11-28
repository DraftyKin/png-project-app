-- PNG Project App: initial schema
-- Every table is tagged with company_id. Row-level security means people only ever see their own company's data.
-- Run this once in the Supabase SQL editor (or with `supabase db push`).

-- ───────────────────────── Companies, people and roles ─────────────────────────
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  ipa_number text,
  tin text,
  country text not null default 'PG',
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table public.memberships (
  company_id uuid not null references public.companies on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role text not null check (role in ('admin','project_manager','supervisor','member','subcontractor','client')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

-- People on file (staff, subcontractors, client reps). They may or may not have an app login.
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  user_id uuid references public.profiles on delete set null,
  full_name text not null,
  phone text,
  email text,
  role text not null default 'member' check (role in ('admin','project_manager','supervisor','member','subcontractor','client')),
  trade text,
  is_subcontractor boolean not null default false,
  subcontractor_company text,
  insurance_expiry date,
  recording_consent boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Projects and work ─────────────────────────
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  name text not null,
  client text,
  contract_value numeric(14,2),
  budget numeric(14,2),
  start_date date,
  end_date date,
  status text not null default 'active' check (status in ('active','on_hold','complete')),
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.project_members (
  project_id uuid not null references public.projects on delete cascade,
  team_member_id uuid not null references public.team_members on delete cascade,
  company_id uuid not null references public.companies on delete cascade,
  project_role text,
  primary key (project_id, team_member_id)
);

create table public.work_packages (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  name text not null,
  scope text,
  subcontractor_id uuid references public.team_members on delete set null,
  status text not null default 'locked' check (status in ('locked','approved','in_progress','complete')),
  created_at timestamptz not null default now()
);

create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  entry_date date not null default current_date,
  weather text not null default 'fine' check (weather in ('fine','rain','storm')),
  workers integer not null default 0 check (workers >= 0),
  hours_each numeric(5,2) not null default 0,
  plant jsonb not null default '[]'::jsonb,
  issues text,
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

create table public.costs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  category text not null check (category in ('materials','plant','labour','subcontract','other')),
  description text not null,
  amount numeric(14,2) not null check (amount >= 0),
  cost_date date not null default current_date,
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Comms, decisions and sign-off (used from phase 2) ─────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid references public.projects on delete cascade,
  channel text not null check (channel in ('whatsapp','email','letter','meeting','app')),
  direction text not null default 'in' check (direction in ('in','out')),
  sender text,
  recipients text[],
  body text,
  attachments jsonb not null default '[]'::jsonb,
  external_id text,
  sent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.decisions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  message_id uuid references public.messages on delete set null,
  summary text not null,
  check_result text not null default 'pending' check (check_result in ('pending','green','amber','red')),
  check_notes jsonb not null default '{}'::jsonb,
  approved_by uuid references public.profiles,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.signoff_forms (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  work_package_id uuid not null references public.work_packages on delete cascade,
  contents jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','sent','signed','rejected')),
  sent_at timestamptz,
  signer_name text,
  signed_at timestamptz,
  signature_path text,
  rejection_note text,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  company_id uuid,
  table_name text not null,
  row_id text,
  action text not null,
  actor uuid default auth.uid(),
  at timestamptz not null default now(),
  data jsonb
);

-- Helpful indexes
create index on public.memberships (user_id);
create index on public.team_members (company_id);
create index on public.projects (company_id);
create index on public.diary_entries (project_id, entry_date desc);
create index on public.costs (project_id, cost_date desc);
create index on public.messages (project_id, sent_at desc);
create index on public.audit_log (company_id, at desc);

-- ───────────────────────── Access helpers ─────────────────────────
create or replace function public.is_member(p_company uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where company_id = p_company and user_id = auth.uid());
$$;

create or replace function public.has_role(p_company uuid, p_roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where company_id = p_company and user_id = auth.uid() and role = any(p_roles));
$$;

-- Creates a company and makes the signed-in user its admin, in one step.
create or replace function public.create_company(p_name text, p_ipa_number text default null, p_tin text default null, p_full_name text default null, p_phone text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_company uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Company name is required'; end if;
  insert into profiles (id, full_name, phone) values (auth.uid(), p_full_name, p_phone)
    on conflict (id) do update set full_name = coalesce(excluded.full_name, profiles.full_name), phone = coalesce(excluded.phone, profiles.phone);
  insert into companies (name, ipa_number, tin) values (trim(p_name), p_ipa_number, p_tin) returning id into v_company;
  insert into memberships (company_id, user_id, role) values (v_company, auth.uid(), 'admin');
  insert into team_members (company_id, user_id, full_name, phone, role, recording_consent, consent_at)
    values (v_company, auth.uid(), coalesce(p_full_name, 'Company admin'), p_phone, 'admin', true, now());
  return v_company;
end; $$;

revoke all on function public.create_company(text, text, text, text, text) from public;
grant execute on function public.create_company(text, text, text, text, text) to authenticated;

-- Profile row for every new login
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Business rules ─────────────────────────
-- Work cannot start until the main contractor has signed the Approval to Commence.
create or replace function public.guard_work_package_start()
returns trigger language plpgsql as $$
begin
  if new.status in ('in_progress','complete') and old.status = 'locked' then
    raise exception 'Not approved: the Approval to Commence must be signed before work starts';
  end if;
  return new;
end; $$;
create trigger work_package_start_guard before update of status on public.work_packages
  for each row execute function public.guard_work_package_start();

-- Signing the form unlocks its work package.
create or replace function public.unlock_on_signoff()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'signed' and old.status is distinct from 'signed' then
    update work_packages set status = 'approved' where id = new.work_package_id and status = 'locked';
  end if;
  return new;
end; $$;
create trigger signoff_unlocks after update of status on public.signoff_forms
  for each row execute function public.unlock_on_signoff();

-- Recorded comms and the audit log can never be edited or deleted.
create or replace function public.block_changes()
returns trigger language plpgsql as $$
begin
  raise exception '% records are write-once and cannot be changed or deleted', tg_table_name;
end; $$;
create trigger messages_write_once before update or delete on public.messages for each row execute function public.block_changes();
create trigger audit_write_once before update or delete on public.audit_log for each row execute function public.block_changes();

-- Audit trail for every change to core records.
create or replace function public.write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(coalesce(new, old));
begin
  insert into audit_log (company_id, table_name, row_id, action, data)
  values ((r->>'company_id')::uuid, tg_table_name, r->>'id', lower(tg_op), r);
  return coalesce(new, old);
end; $$;

do $$
declare t text;
begin
  foreach t in array array['team_members','projects','work_packages','diary_entries','costs','messages','decisions','signoff_forms'] loop
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t, t);
  end loop;
end $$;

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.team_members enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.work_packages enable row level security;
alter table public.diary_entries enable row level security;
alter table public.costs enable row level security;
alter table public.messages enable row level security;
alter table public.decisions enable row level security;
alter table public.signoff_forms enable row level security;
alter table public.audit_log enable row level security;

create policy "members read their company" on public.companies for select using (is_member(id));
create policy "admins update their company" on public.companies for update using (has_role(id, array['admin']));

create policy "read own profile and colleagues" on public.profiles for select using (
  id = auth.uid() or exists (select 1 from memberships m1 join memberships m2 on m1.company_id = m2.company_id where m1.user_id = auth.uid() and m2.user_id = profiles.id));
create policy "update own profile" on public.profiles for update using (id = auth.uid());

create policy "members read memberships" on public.memberships for select using (is_member(company_id));
create policy "admins manage memberships" on public.memberships for all using (has_role(company_id, array['admin'])) with check (has_role(company_id, array['admin']));

create policy "members read team" on public.team_members for select using (is_member(company_id));
create policy "managers manage team" on public.team_members for all
  using (has_role(company_id, array['admin','project_manager'])) with check (has_role(company_id, array['admin','project_manager']));

create policy "members read projects" on public.projects for select using (is_member(company_id));
create policy "managers manage projects" on public.projects for all
  using (has_role(company_id, array['admin','project_manager'])) with check (has_role(company_id, array['admin','project_manager']));

create policy "members read project members" on public.project_members for select using (is_member(company_id));
create policy "managers manage project members" on public.project_members for all
  using (has_role(company_id, array['admin','project_manager'])) with check (has_role(company_id, array['admin','project_manager']));

create policy "members read packages" on public.work_packages for select using (is_member(company_id));
create policy "managers manage packages" on public.work_packages for all
  using (has_role(company_id, array['admin','project_manager'])) with check (has_role(company_id, array['admin','project_manager']));

create policy "members read diary" on public.diary_entries for select using (is_member(company_id));
create policy "site staff write diary" on public.diary_entries for insert
  with check (has_role(company_id, array['admin','project_manager','supervisor','member']));
create policy "authors and managers edit diary" on public.diary_entries for update
  using (created_by = auth.uid() or has_role(company_id, array['admin','project_manager']));

create policy "members read costs" on public.costs for select using (is_member(company_id) and not has_role(company_id, array['client','subcontractor']));
create policy "staff write costs" on public.costs for insert with check (has_role(company_id, array['admin','project_manager','supervisor']));
create policy "managers edit costs" on public.costs for update using (has_role(company_id, array['admin','project_manager']));
create policy "managers delete costs" on public.costs for delete using (has_role(company_id, array['admin','project_manager']));

create policy "members read messages" on public.messages for select using (is_member(company_id));
create policy "members log messages" on public.messages for insert with check (is_member(company_id));

create policy "members read decisions" on public.decisions for select using (is_member(company_id));
create policy "members raise decisions" on public.decisions for insert with check (is_member(company_id));
create policy "managers resolve decisions" on public.decisions for update using (has_role(company_id, array['admin','project_manager']));

create policy "members read signoffs" on public.signoff_forms for select using (is_member(company_id));
create policy "managers prepare signoffs" on public.signoff_forms for insert with check (has_role(company_id, array['admin','project_manager']));
create policy "managers and clients update signoffs" on public.signoff_forms for update using (has_role(company_id, array['admin','project_manager','client']));

create policy "admins read audit" on public.audit_log for select using (has_role(company_id, array['admin']));
