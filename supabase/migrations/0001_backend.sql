-- MAF TECH : base de la page d'administration et du contenu du site.
-- Les adresses des administrateurs ne sont pas ici (dépôt public) : voir docs/backend.md.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.members (
  id text primary key,
  name text not null check (length(name) between 1 and 80),
  first text not null default '',
  initials text not null default '',
  role text not null default '',
  position double precision not null default 0
);

-- Qui peut se connecter. Schéma non exposé par l'API.
create table private.admins (
  email text primary key check (email = lower(email)),
  member_id text not null references public.members (id)
);
alter table private.admins enable row level security;

create function private.current_member() returns text
language sql stable security definer set search_path = '' as $$
  select a.member_id
  from auth.users u
  join private.admins a on a.email = lower(u.email)
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.current_member() is not null
$$;

revoke all on function private.current_member() from public, anon;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.current_member() to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Le membre connecté, ou null.
create function public.me() returns text
language sql stable security invoker set search_path = '' as $$
  select private.current_member()
$$;
revoke all on function public.me() from public, anon;
grant execute on function public.me() to authenticated;

create table public.projects (
  id text primary key,
  name text not null check (length(name) between 1 and 80),
  goal text not null default '',
  status text not null default 'actif' check (status in ('idee', 'actif', 'pause', 'termine')),
  owner text references public.members (id) on delete set null,
  start_date date,
  due date,
  position double precision not null default 0
);

create table public.milestones (
  id text primary key,
  project_id text not null references public.projects (id) on delete cascade,
  title text not null check (length(title) between 1 and 120),
  due date,
  done_at timestamp
);

create table public.problems (
  id text primary key,
  title text not null check (length(title) <= 90),
  details text not null default '' check (length(details) <= 2000),
  sector text not null default 'Autre',
  place text not null default '',
  author text not null default '',
  stage text not null default 'recu' check (stage in ('recu', 'etude', 'construction', 'ligne')),
  votes integer not null default 1 check (votes >= 0),
  due date,
  owner text references public.members (id) on delete set null,
  project_id text references public.projects (id) on delete set null,
  position double precision not null default 0,
  source text not null default 'equipe' check (source in ('equipe', 'site')),
  created_at timestamp not null default (now() at time zone 'Africa/Conakry')
);

create table public.tasks (
  id text primary key,
  title text not null check (length(title) <= 120),
  description text not null default '',
  status text not null default 'todo' check (status in ('todo', 'doing', 'blocked', 'done')),
  priority text not null default 'moyenne' check (priority in ('basse', 'moyenne', 'haute')),
  assignee text references public.members (id) on delete set null,
  due date,
  done_at timestamp,
  problem_id text references public.problems (id) on delete set null,
  project_id text references public.projects (id) on delete set null,
  milestone_id text references public.milestones (id) on delete set null
);

create table public.events (
  id text primary key,
  title text not null check (length(title) between 1 and 120),
  kind text not null default 'reunion' check (kind in ('reunion', 'appel', 'visite', 'autre')),
  day date not null,
  hour text not null default '',
  owner text references public.members (id) on delete set null,
  project_id text references public.projects (id) on delete set null,
  done_at timestamp
);

create table public.ideas (
  id text primary key,
  title text not null check (length(title) between 1 and 120),
  details text not null default '',
  author text references public.members (id) on delete set null,
  status text not null default 'nouvelle' check (status in ('nouvelle', 'retenue', 'ecartee')),
  project_id text references public.projects (id) on delete set null,
  created_at timestamp not null default (now() at time zone 'Africa/Conakry')
);

create table public.idea_votes (
  id text primary key,
  idea_id text not null references public.ideas (id) on delete cascade,
  member_id text not null references public.members (id) on delete cascade,
  unique (idea_id, member_id)
);

create table public.comments (
  id text primary key,
  problem_id text references public.problems (id) on delete cascade,
  task_id text references public.tasks (id) on delete cascade,
  author text references public.members (id) on delete set null,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamp not null default (now() at time zone 'Africa/Conakry'),
  check (num_nonnulls(problem_id, task_id) = 1)
);

create table public.activity (
  id text primary key,
  kind text not null,
  text text not null,
  member_id text references public.members (id) on delete set null,
  problem_id text,
  at timestamp not null default (now() at time zone 'Africa/Conakry')
);

create table public.settings (
  id text primary key check (id = 'app'),
  space text not null,
  stage_names jsonb not null
);

-- Contenu du site : `draft` se modifie, `published` est ce que le public voit.
create table public.content (
  id text primary key,
  kind text not null check (kind in ('solution', 'service', 'member')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,80}$'),
  position double precision not null default 0,
  draft jsonb not null,
  published jsonb,
  unique (kind, slug)
);

do $$
declare t text;
begin
  foreach t in array array['members', 'projects', 'milestones', 'problems', 'tasks', 'events', 'ideas',
                           'idea_votes', 'comments', 'activity', 'settings', 'content'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy admins on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;

-- Le public ne lit que ce qui est publié, jamais les brouillons.
grant select (kind, slug, position, published) on public.content to anon;
create policy published on public.content for select to anon using (published is not null);

-- Formulaire public : seule porte d'écriture d'un visiteur, avec limites contre le spam.
create function public.submit_problem(
  p_title text, p_sector text, p_place text, p_details text, p_name text, p_trap text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_title text := btrim(coalesce(p_title, ''));
  v_details text := btrim(coalesce(p_details, ''));
  v_now timestamp := now() at time zone 'Africa/Conakry';
  v_id text := gen_random_uuid()::text;
begin
  if coalesce(p_trap, '') <> '' then return; end if; -- champ invisible rempli : robot
  if length(v_title) not between 1 and 90 or length(v_details) not between 1 and 900
     or length(coalesce(p_place, '')) > 60 or length(coalesce(p_name, '')) > 60 then
    raise exception 'invalid';
  end if;
  if p_sector is null or p_sector not in ('Santé', 'Éducation', 'Transport', 'Commerce',
     'Démarches administratives', 'Eau et électricité', 'Services à domicile', 'Autre') then
    raise exception 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('submit_problem'));
  if exists (select 1 from public.problems where source = 'site' and title = v_title and details = v_details
             and created_at > v_now - interval '1 day') then
    return;
  end if;
  if (select count(*) from public.problems where source = 'site' and created_at > v_now - interval '1 hour') >= 20
     or (select count(*) from public.problems where source = 'site' and created_at > v_now - interval '1 day') >= 100 then
    raise exception 'busy';
  end if;
  insert into public.problems (id, title, details, sector, place, author, source, position, created_at)
  values (v_id, v_title, v_details, p_sector, btrim(coalesce(p_place, '')), btrim(coalesce(p_name, '')),
          'site', -extract(epoch from now()), v_now);
  insert into public.activity (id, kind, text, problem_id, at)
  values (gen_random_uuid()::text, 'nouveau', 'Reçu par le site : ' || v_title || '.', v_id, v_now);
end $$;
revoke all on function public.submit_problem(text, text, text, text, text, text) from public;
grant execute on function public.submit_problem(text, text, text, text, text, text) to anon, authenticated;

create index on public.milestones (project_id);
create index on public.problems (project_id);
create index on public.problems (owner);
create index on public.tasks (problem_id);
create index on public.tasks (project_id);
create index on public.tasks (milestone_id);
create index on public.tasks (assignee);
create index on public.comments (problem_id);
create index on public.comments (task_id);
