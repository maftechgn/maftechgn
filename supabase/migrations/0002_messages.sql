-- Messages du formulaire de contact. Même règle que le reste : seule l'équipe lit.

create table public.messages (
  id text primary key,
  name text not null default '' check (length(name) <= 60),
  contact text not null check (length(contact) between 1 and 120),
  body text not null check (length(body) between 1 and 1000),
  done_at timestamp,
  created_at timestamp not null default (now() at time zone 'Africa/Conakry')
);

alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, insert, update, delete on public.messages to authenticated;
create policy admins on public.messages for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
alter publication supabase_realtime add table public.messages;

-- Seule porte d'écriture d'un visiteur, avec limites contre le spam.
create function public.submit_message(
  p_name text, p_contact text, p_message text, p_trap text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_contact text := btrim(coalesce(p_contact, ''));
  v_body text := btrim(coalesce(p_message, ''));
  v_now timestamp := now() at time zone 'Africa/Conakry';
begin
  if coalesce(p_trap, '') <> '' then return; end if; -- champ invisible rempli : robot
  if length(v_name) > 60 or length(v_contact) not between 1 and 120 or length(v_body) not between 1 and 1000 then
    raise exception 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('submit_message'));
  if exists (select 1 from public.messages where contact = v_contact and body = v_body
             and created_at > v_now - interval '1 day') then
    return;
  end if;
  if (select count(*) from public.messages where created_at > v_now - interval '1 hour') >= 20
     or (select count(*) from public.messages where created_at > v_now - interval '1 day') >= 100 then
    raise exception 'busy';
  end if;
  insert into public.messages (id, name, contact, body, created_at)
  values (gen_random_uuid()::text, v_name, v_contact, v_body, v_now);
end $$;
revoke all on function public.submit_message(text, text, text, text) from public;
grant execute on function public.submit_message(text, text, text, text) to anon, authenticated;
