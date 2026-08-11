-- =====================================================================
-- Swatcham Beverages — plant layout database
-- Run this once in the Supabase SQL editor (Dashboard > SQL > New query).
-- =====================================================================

create table if not exists stages (
  id         text primary key,
  name       text not null,
  note       text default '',
  ord        int  not null default 0,
  updated_at timestamptz default now()
);

create table if not exists machines (
  id         text primary key,
  tag        text not null,
  name       text not null,
  stage      text references stages(id) on delete set null,
  zone       text,
  line       text,
  detail     text default '',
  status     text default 'Planned',
  notes      text default '',
  x          int default 0,
  y          int default 0,
  updated_at timestamptz default now()
);

create table if not exists cameras (
  id         text primary key,
  tag        text not null,
  name       text not null,
  model      text default '',
  machine    text references machines(id) on delete set null,
  stage      text references stages(id) on delete set null,
  zone       text,
  purpose    text default '',          -- what this camera is meant to catch
  status     text default 'Planned',   -- Installed | Planned | Faulty
  dir        int default 0,            -- direction it faces, degrees
  x          int default 0,
  y          int default 0,
  notes      text default '',
  updated_at timestamptz default now()
);

create table if not exists tasks (
  id         text primary key,
  title      text not null,
  detail     text default '',
  type       text default 'Issue',     -- Issue | Feature | Training | Maintenance
  pri        text default 'P2',        -- P0..P3
  stage      text references stages(id) on delete set null,
  status     text default 'Backlog',   -- Backlog | In progress | Blocked | Done
  owner      text default '',
  created    date default current_date,
  updated_at timestamptz default now()
);

create table if not exists roles (
  id         text primary key,
  name       text not null,
  line       text default '',
  note       text default '',
  updated_at timestamptz default now()
);

create table if not exists assignments (
  id         text primary key,
  person     text not null,
  role       text references roles(id) on delete set null,
  day        text not null,             -- Mon..Sun
  shift      text not null,             -- Morning | Evening | Night | General
  line       text default '',
  status     text default 'Scheduled',  -- Scheduled | Confirmed | Leave | Swapped
  notes      text default '',
  updated_at timestamptz default now()
);

create table if not exists pest_flags (
  id         text primary key,         -- bait station tag, e.g. RB22
  flagged    boolean default false,
  updated_at timestamptz default now()
);

create table if not exists plant_meta (
  id         int primary key default 1,
  rev        int default 1,
  updated_at timestamptz default now(),
  updated_by text default ''
);

create index if not exists machines_stage_idx on machines(stage);
create index if not exists cameras_machine_idx on cameras(machine);
create index if not exists tasks_status_idx on tasks(status);
create index if not exists assignments_role_idx on assignments(role);
create index if not exists assignments_day_shift_idx on assignments(day, shift);

-- ---------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------
alter table stages      enable row level security;
alter table machines    enable row level security;
alter table cameras     enable row level security;
alter table tasks       enable row level security;
alter table roles       enable row level security;
alter table assignments enable row level security;
alter table pest_flags  enable row level security;
alter table plant_meta  enable row level security;

-- Option A (recommended): only people you create accounts for can read or write.
-- Set requireAuth: true in js/config.js / the deploy workflow.
do $$
declare t text;
begin
  foreach t in array array['stages','machines','cameras','tasks','roles','assignments','pest_flags','plant_meta'] loop
    execute format('drop policy if exists "team read" on %I', t);
    execute format('drop policy if exists "team write" on %I', t);
    execute format('create policy "team read"  on %I for select to authenticated using (true)', t);
    execute format('create policy "team write" on %I for all    to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Option B: no per-person sign-in, gated instead by one shared static token
-- that every visitor's browser must send as the "x-plant-token" header.
-- Active because requireAuth is set to false for this deployment.
--
-- Replace REPLACE-WITH-YOUR-TOKEN below with a long random string before
-- running this file (e.g. generate one with `openssl rand -base64 18`).
-- Do not commit the real value to a public repo — it belongs only in this
-- SQL editor and in what you hand out to your team. The app asks for it once
-- per device and remembers it in that browser's local storage.
create or replace function public.has_plant_access()
returns boolean
language sql
stable
as $$
  select coalesce(current_setting('request.headers', true)::json->>'x-plant-token', '')
       = 'REPLACE-WITH-YOUR-TOKEN';
$$;

-- Lets the app verify a token without needing rows in any table to check
-- against (a plain RLS-gated select can't tell "wrong token" from "table
-- genuinely empty" — both come back as zero rows with no error).
create or replace function public.check_plant_access()
returns boolean
language sql
stable
as $$ select public.has_plant_access(); $$;
grant execute on function public.check_plant_access() to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['stages','machines','cameras','tasks','roles','assignments','pest_flags','plant_meta'] loop
    execute format('drop policy if exists "public write" on %I', t);
    execute format('create policy "public write" on %I for all to anon using (public.has_plant_access()) with check (public.has_plant_access())', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Handy views for reporting straight out of the database
-- ---------------------------------------------------------------------
create or replace view v_line_walk as
  select s.ord + 1 as step, s.name as stage, m.tag, m.name as machine, m.line, m.status,
         count(c.id) as cameras
  from stages s
  left join machines m on m.stage = s.id
  left join cameras c on c.machine = m.id
  group by s.ord, s.name, m.tag, m.name, m.line, m.status
  order by s.ord, m.tag;

create or replace view v_camera_gaps as
  select s.ord + 1 as step, s.name as stage, count(m.id) as machines
  from stages s
  left join machines m on m.stage = s.id
  where not exists (
    select 1 from cameras c
    where c.stage = s.id or c.machine in (select id from machines where stage = s.id)
  )
  group by s.ord, s.name
  order by s.ord;

create or replace view v_open_work as
  select t.pri, t.type, t.title, s.name as stage, t.status, t.owner, t.created
  from tasks t left join stages s on s.id = t.stage
  where t.status <> 'Done'
  order by t.pri, t.created;

create or replace view v_shift_roster as
  select a.day, a.shift, r.name as role, a.person, a.line, a.status
  from assignments a left join roles r on r.id = a.role
  order by array_position(array['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], a.day),
           array_position(array['Morning','Evening','Night','General'], a.shift);
