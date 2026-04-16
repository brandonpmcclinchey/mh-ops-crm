-- MH Ops CRM Schema
-- Run this entire file in Supabase SQL Editor

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  portfolio text not null,
  category text not null,
  priority text not null,
  assignee text not null,
  status text not null default 'Not Started',
  due_date text default '',
  notes text default '',
  created_at timestamp with time zone default now()
);

create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  unit text not null,
  name text not null,
  portfolio text not null,
  rent numeric default 0,
  lease_end text default '',
  status text not null default 'Current',
  renewal_status text default '',
  notes text default '',
  created_at timestamp with time zone default now()
);

create table if not exists work_orders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  portfolio text not null,
  unit text default '',
  priority text not null,
  assignee text not null,
  status text not null default 'Open',
  opened text not null,
  notes text default '',
  created_at timestamp with time zone default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  portfolio text not null,
  date text not null,
  content text default '',
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table tasks enable row level security;
alter table tenants enable row level security;
alter table work_orders enable row level security;
alter table meetings enable row level security;

-- Allow full public access (team app, no auth needed)
create policy "Allow all on tasks" on tasks for all using (true) with check (true);
create policy "Allow all on tenants" on tenants for all using (true) with check (true);
create policy "Allow all on work_orders" on work_orders for all using (true) with check (true);
create policy "Allow all on meetings" on meetings for all using (true) with check (true);
