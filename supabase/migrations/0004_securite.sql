-- Sécurité : inscriptions fermées, session de 10 minutes d'inactivité et 12 heures au plus, anti-spam par visiteur, origine du formulaire et longueurs vérifiées.

-- 1. La base ne reconnaît plus le membre 12 heures après la connexion, ou après 10 minutes sans activité.
create table private.session_seen (
  session_id uuid primary key,
  seen_at timestamptz not null default now()
);
alter table private.session_seen enable row level security;

create or replace function private.current_member() returns text
language sql stable security definer set search_path = '' as $$
  select a.member_id
  from auth.users u
  join private.admins a on a.email = lower(u.email)
  join auth.sessions s on s.user_id = u.id
   and s.id = nullif((select auth.jwt()) ->> 'session_id', '')::uuid
  left join private.session_seen h on h.session_id = s.id
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null
    and s.created_at > now() - interval '12 hours'
    and coalesce(h.seen_at, s.created_at) > now() - interval '10 minutes'
$$;

-- La page signale l'activité. Une session déjà expirée n'est plus reconnue, donc ne peut pas se prolonger.
create function public.touch() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.current_member() is null then return; end if;
  delete from private.session_seen where seen_at < now() - interval '1 day';
  insert into private.session_seen (session_id)
  values (((select auth.jwt()) ->> 'session_id')::uuid)
  on conflict (session_id) do update set seen_at = now();
end $$;
revoke all on function public.touch() from public, anon;
grant execute on function public.touch() to authenticated;

-- Inscriptions fermées : un compte ne peut être créé que pour une adresse déjà inscrite dans private.admins,
-- quel que soit le réglage du tableau de bord.
create function private.close_signups() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.admins a where a.email = lower(new.email)) then
    raise exception 'signups closed';
  end if;
  return new;
end $$;
revoke all on function private.close_signups() from public, anon, authenticated;
create trigger close_signups before insert on auth.users
  for each row execute function private.close_signups();

-- 2. Contrôle commun aux deux formulaires publics. L'adresse IP n'est jamais enregistrée en clair :
--    seule une empreinte du jour est gardée, effacée après 24 heures.
create table private.form_hits (
  visitor text not null,
  at timestamptz not null default now()
);
create index on private.form_hits (visitor, at);
alter table private.form_hits enable row level security;

create function private.guard_form(p_form text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_origin text := v_headers ->> 'origin';
  v_ip text := coalesce(v_headers ->> 'cf-connecting-ip', btrim(split_part(v_headers ->> 'x-forwarded-for', ',', 1)));
  v_visitor text;
begin
  -- Un autre site ne peut pas faire envoyer le formulaire par le navigateur de ses visiteurs.
  if v_origin is not null and v_origin not in ('https://maftechgn.vercel.app', 'http://localhost:3231') then
    raise exception 'invalid';
  end if;
  if coalesce(v_ip, '') = '' then return; end if;
  v_visitor := encode(sha256(convert_to(p_form || '|' || v_ip || '|' || current_date::text, 'UTF8')), 'hex');
  delete from private.form_hits where at < now() - interval '1 day';
  -- Seuil large : en Guinée, beaucoup d'abonnés mobiles partagent la même adresse.
  if (select count(*) from private.form_hits where visitor = v_visitor and at > now() - interval '1 hour') >= 8 then
    raise exception 'busy';
  end if;
  insert into private.form_hits (visitor) values (v_visitor);
end $$;
revoke all on function private.guard_form(text) from public, anon, authenticated;

-- Le contrôle s'exécute avant toute insertion venue du site, sans recopier les deux fonctions d'envoi.
create function private.guard_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Les membres connectés écrivent directement : la limite vise les visiteurs.
  if coalesce((select auth.role()), '') = 'anon' then
    perform private.guard_form(tg_table_name);
  end if;
  return new;
end $$;
revoke all on function private.guard_insert() from public, anon, authenticated;

create trigger guard_insert before insert on public.problems
  for each row execute function private.guard_insert();
create trigger guard_insert before insert on public.messages
  for each row execute function private.guard_insert();

-- 3. Un message doit laisser un moyen de répondre.
alter table public.messages add constraint messages_contact_format check (
  contact ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  or (contact ~ '^\+?[0-9[:space:]().-]+$' and length(regexp_replace(contact, '[^0-9]', '', 'g')) >= 8)
) not valid;

-- 4. Longueurs maximales là où rien ne les bornait (`not valid` : les lignes existantes restent).
alter table public.projects add constraint projects_goal_length check (length(goal) <= 4000) not valid;
alter table public.tasks add constraint tasks_description_length check (length(description) <= 8000) not valid;
alter table public.ideas add constraint ideas_details_length check (length(details) <= 8000) not valid;
alter table public.events add constraint events_hour_length check (length(hour) <= 20) not valid;
alter table public.activity add constraint activity_text_length check (length(text) <= 1000) not valid;
alter table public.content add constraint content_size check (
  pg_column_size(draft) <= 200000 and (published is null or pg_column_size(published) <= 200000)) not valid;
