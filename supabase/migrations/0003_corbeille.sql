-- Corbeille : plus aucune suppression physique depuis la plateforme.
-- Une ligne supprimée reste en place avec `deleted_at` et `deleted_by`, remplis ici et non par la page.

create function private.stamp_deletion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.deleted_at is null then
    new.deleted_by := null;
  elsif old.deleted_at is null then
    new.deleted_at := now() at time zone 'Africa/Conakry';
    new.deleted_by := private.current_member();
  else
    new.deleted_at := old.deleted_at;
    new.deleted_by := old.deleted_by;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['projects', 'milestones', 'problems', 'tasks', 'events', 'ideas',
                           'idea_votes', 'content', 'messages'] loop
    execute format('alter table public.%I add column deleted_at timestamp', t);
    execute format('alter table public.%I add column deleted_by text references public.members (id)', t);
    execute format(
      'create trigger stamp_deletion before update on public.%I for each row execute function private.stamp_deletion()', t);
  end loop;
  -- Le droit d'effacer est retiré partout, y compris des tables sans corbeille.
  foreach t in array array['members', 'projects', 'milestones', 'problems', 'tasks', 'events', 'ideas',
                           'idea_votes', 'comments', 'activity', 'settings', 'content', 'messages'] loop
    execute format('revoke delete, truncate on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Le public ne voit jamais un contenu mis à la corbeille.
drop policy published on public.content;
create policy published on public.content for select to anon using (published is not null and deleted_at is null);
