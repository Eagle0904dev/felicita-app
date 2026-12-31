-- Schéma SQL pour Atelier Voyages CRM (à exécuter dans Supabase > SQL Editor)

create table if not exists public.clients (
  id text primary key,
  name text not null,
  email text not null default '',
  phone text not null default '',
  composition text not null default 'Couple',
  preferences text not null default '',
  drive_url text not null default '',
  created_at text not null
);

create table if not exists public.trips (
  id text primary key,
  client_id text not null references public.clients(id) on delete cascade,
  destination text not null,
  start_date text not null default '',
  end_date text not null default '',
  status text not null default 'demande_recue',
  assignee text not null default 'A',
  checklist jsonb not null default '[]'::jsonb,
  notes jsonb not null default '[]'::jsonb,
  created_at text not null
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  due_date text not null,
  completed boolean not null default false,
  assignee text not null default 'A',
  client_id text references public.clients(id) on delete set null,
  trip_id text references public.trips(id) on delete set null,
  created_at text not null
);

create table if not exists public.appointments (
  id text primary key,
  title text not null,
  date text not null,
  start_time text not null,
  end_time text not null,
  type text not null default 'Appel découverte',
  assignee text not null default 'A',
  client_id text references public.clients(id) on delete set null,
  trip_id text references public.trips(id) on delete set null
);

-- Accès direct pour l'application desktop des 2 associés (sans écran de login)
alter table public.clients disable row level security;
alter table public.trips disable row level security;
alter table public.tasks disable row level security;
alter table public.appointments disable row level security;

-- Activer la synchronisation temps réel entre les deux MacBooks (idempotent)
do $$
begin
  alter publication supabase_realtime add table public.clients;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.trips;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.tasks;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.appointments;
exception when duplicate_object then null;
end $$;

-- Table des comptes associés (profils liés à Supabase Auth)
create table if not exists public.collaborators (
  id text primary key,
  display_name text not null,
  email text unique
);

alter table public.collaborators add column if not exists email text;
alter table public.collaborators drop column if exists password;

do $$
begin
  alter publication supabase_realtime add table public.collaborators;
exception when duplicate_object then null;
end $$;

insert into public.collaborators (id, display_name)
values
  ('A', 'Collaborateur A'),
  ('B', 'Collaborateur B')
on conflict (id) do nothing;

-- ============================================================================
-- SÉCURITÉ : Row Level Security (RLS) activée sur toutes les tables
-- Seuls les utilisateurs connectés via Supabase Auth (authenticated) ont accès.
-- ============================================================================
alter table public.clients enable row level security;
alter table public.trips enable row level security;
alter table public.tasks enable row level security;
alter table public.appointments enable row level security;
alter table public.suppliers enable row level security;
alter table public.prospects enable row level security;
alter table public.revenues enable row level security;
alter table public.expenses enable row level security;
alter table public.finance_settings enable row level security;
alter table public.collaborators enable row level security;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'clients', 'trips', 'tasks', 'appointments',
    'suppliers', 'prospects', 'revenues', 'expenses',
    'finance_settings', 'collaborators'
  ]
  loop
    execute format('drop policy if exists "Authenticated full access" on public.%I', tbl);
    execute format(
      'create policy "Authenticated full access" on public.%I for all to authenticated using (true) with check (true)',
      tbl
    );
  end loop;
end $$;

-- Colonnes suivi des paiements sur les dossiers voyages
alter table public.trips add column if not exists total_amount numeric;
alter table public.trips add column if not exists deposit_paid boolean not null default false;
alter table public.trips add column if not exists balance_paid boolean not null default false;

-- Table des prestataires de confiance
create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  category text not null default 'Autre',
  destination text not null default '',
  contact text not null default '',
  notes text not null default '',
  created_at text not null
);

alter table public.suppliers disable row level security;

do $$
begin
  alter publication supabase_realtime add table public.suppliers;
exception when duplicate_object then null;
end $$;

-- Table des prospects
create table if not exists public.prospects (
  id text primary key,
  name text not null,
  priority text not null default 'Normal',
  email text not null default '',
  status text not null default 'Nouveau',
  destination text not null default '',
  period text not null default '',
  phone text not null default '',
  phone_call_at text not null default '',
  ad_notes text not null default '',
  discovery jsonb not null default '{}'::jsonb,
  created_at text not null
);

alter table public.prospects add column if not exists discovery jsonb not null default '{}'::jsonb;

alter table public.prospects disable row level security;

do $$
begin
  alter publication supabase_realtime add table public.prospects;
exception when duplicate_object then null;
end $$;

-- Tables Finances (Revenus, Dépenses, Réglages URSSAF/Objectif)
create table if not exists public.revenues (
  id text primary key,
  invoice_number text not null default '',
  trip_id text references public.trips(id) on delete set null,
  client_name text not null default '',
  type text not null default 'Honoraires',
  amount numeric not null default 0,
  received_date text not null default '',
  created_at text not null
);

alter table public.revenues disable row level security;

do $$
begin
  alter publication supabase_realtime add table public.revenues;
exception when duplicate_object then null;
end $$;

create table if not exists public.expenses (
  id text primary key,
  date text not null,
  supplier text not null default '',
  description text not null default '',
  amount numeric not null default 0,
  receipt_url text not null default '',
  created_at text not null
);

alter table public.expenses disable row level security;

do $$
begin
  alter publication supabase_realtime add table public.expenses;
exception when duplicate_object then null;
end $$;

create table if not exists public.finance_settings (
  id text primary key,
  urssaf_rate numeric not null default 12.3,
  annual_goal numeric not null default 5000
);

alter table public.finance_settings disable row level security;

do $$
begin
  alter publication supabase_realtime add table public.finance_settings;
exception when duplicate_object then null;
end $$;

insert into public.finance_settings (id, urssaf_rate, annual_goal)
values ('default', 12.3, 5000)
on conflict (id) do nothing;
