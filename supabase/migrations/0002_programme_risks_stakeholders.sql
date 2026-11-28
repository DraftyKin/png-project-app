-- PNG Project App: phase 2 (programme, risk register, stakeholders)
-- Run after 0001_init.sql, in the Supabase SQL editor.

-- ───────────────────────── Programme: tasks and milestones ─────────────────────────
create table public.programme_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  kind text not null default 'task' check (kind in ('task','milestone')),
  name text not null,
  start_date date not null,
  end_date date not null,
  percent_complete integer not null default 0 check (percent_complete between 0 and 100),
  sort_order integer not null default 0,
  created_by uuid references public.profiles,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index on public.programme_items (project_id, start_date);

-- ───────────────────────── Risk register ─────────────────────────
create table public.risks (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  ref text,
  title text not null,
  likelihood smallint not null check (likelihood between 1 and 3),   -- 1 unlikely, 2 possible, 3 likely
  consequence smallint not null check (consequence between 1 and 3), -- 1 minor, 2 moderate, 3 major
  rating text generated always as (
    case when likelihood * consequence >= 6 then 'high' when likelihood * consequence >= 3 then 'medium' else 'low' end
  ) stored,
  control text,
  owner text,
  review_date date,
  status text not null default 'open' check (status in ('open','closed')),
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);
create index on public.risks (project_id, status);

-- Numbers each project's risks R-01, R-02, ...
create or replace function public.set_risk_ref()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.ref is null then
    select 'R-' || lpad((count(*) + 1)::text, 2, '0') into new.ref from risks where project_id = new.project_id;
  end if;
  return new;
end; $$;
create trigger risks_set_ref before insert on public.risks for each row execute function public.set_risk_ref();

-- ───────────────────────── Stakeholders ─────────────────────────
create table public.stakeholders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  name text not null,
  role text,
  level text not null default 'keep_informed' check (level in ('manage_closely','keep_satisfied','keep_informed','monitor')),
  phone text,
  email text,
  last_contact_date date,
  last_contact_note text,
  next_action text,
  next_action_date date,
  created_by uuid references public.profiles,
  created_at timestamptz not null default now()
);
create index on public.stakeholders (project_id, next_action_date);

-- Contact log: every call, meeting or message with a stakeholder. Write-once.
create table public.stakeholder_contacts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  stakeholder_id uuid not null references public.stakeholders on delete cascade,
  contact_date date not null default current_date,
  method text not null check (method in ('call','meeting','email','whatsapp','letter')),
  note text not null,
  next_action text,
  next_action_date date,
  created_by uuid references public.profiles default auth.uid(),
  created_at timestamptz not null default now()
);
create index on public.stakeholder_contacts (stakeholder_id, contact_date desc);

-- Logging a contact updates the stakeholder's last contact and next action.
create or replace function public.apply_stakeholder_contact()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update stakeholders set
    last_contact_date = greatest(coalesce(last_contact_date, new.contact_date), new.contact_date),
    last_contact_note = new.note,
    next_action = new.next_action,
    next_action_date = new.next_action_date
  where id = new.stakeholder_id;
  return new;
end; $$;
create trigger stakeholder_contact_applied after insert on public.stakeholder_contacts
  for each row execute function public.apply_stakeholder_contact();
create trigger stakeholder_contacts_write_once before update or delete on public.stakeholder_contacts
  for each row execute function public.block_changes();

-- Audit trail
do $$
declare t text;
begin
  foreach t in array array['programme_items','risks','stakeholders','stakeholder_contacts'] loop
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t, t);
  end loop;
end $$;

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.programme_items enable row level security;
alter table public.risks enable row level security;
alter table public.stakeholders enable row level security;
alter table public.stakeholder_contacts enable row level security;

create policy "members read programme" on public.programme_items for select using (is_member(company_id));
create policy "site leads add programme items" on public.programme_items for insert
  with check (has_role(company_id, array['admin','project_manager','supervisor']));
create policy "site leads update programme items" on public.programme_items for update
  using (has_role(company_id, array['admin','project_manager','supervisor']));
create policy "managers delete programme items" on public.programme_items for delete
  using (has_role(company_id, array['admin','project_manager']));

create policy "staff read risks" on public.risks for select using (is_member(company_id) and not has_role(company_id, array['client']));
create policy "staff raise risks" on public.risks for insert
  with check (has_role(company_id, array['admin','project_manager','supervisor','member']));
create policy "managers update risks" on public.risks for update using (has_role(company_id, array['admin','project_manager']));

create policy "staff read stakeholders" on public.stakeholders for select
  using (is_member(company_id) and not has_role(company_id, array['client','subcontractor']));
create policy "managers manage stakeholders" on public.stakeholders for all
  using (has_role(company_id, array['admin','project_manager'])) with check (has_role(company_id, array['admin','project_manager']));

create policy "staff read contacts" on public.stakeholder_contacts for select
  using (is_member(company_id) and not has_role(company_id, array['client','subcontractor']));
create policy "staff log contacts" on public.stakeholder_contacts for insert
  with check (has_role(company_id, array['admin','project_manager','supervisor']));
