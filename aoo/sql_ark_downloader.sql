-- =====================================================================
-- Wiz fan Club – Freigabe „Ark Downloader“ (5. Häkchen) + geschützter Datei-Speicher
-- Einmal im Supabase SQL Editor ausführen (setzt das Freigabe-SQL voraus). Mehrfach ausführen schadet nicht.
-- =====================================================================

-- 1) Neues Häkchen
alter table public.user_access add column if not exists ark_dl boolean not null default false;

-- 2) Prüffunktion kennt jetzt auch 'ark_dl'
create or replace function public.acc(flag text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or coalesce((
    select case flag when 'ark' then a.ark when 'battles' then a.battles when 'rest' then a.rest when 'ark_lead' then a.ark_lead
                     when 'ark_dl' then (a.ark and a.ark_dl) else false end
    from public.user_access a where a.user_id = auth.uid()), false);
$$;

-- 3) Liste für die Admin-Seite „Freigaben“ (mit ark_dl)
drop function if exists public.admin_users();
create function public.admin_users()
returns table (user_id uuid, username text, governor_id text, created_at timestamptz, last_sign_in timestamptz,
               is_admin boolean, has_row boolean, ark boolean, battles boolean, rest boolean, ark_lead boolean, ark_dl boolean, kingdoms int[])
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  select u.id,
         coalesce(lb.username, u.raw_user_meta_data->>'username', split_part(u.email, '@', 1))::text,
         coalesce(nullif(lb.governor_id::text, ''), u.raw_user_meta_data->>'governor_id')::text,
         u.created_at, u.last_sign_in_at,
         exists (select 1 from public.feature_access f where f.user_id = u.id and f.feature = 'admin'),
         a.user_id is not null,
         coalesce(a.ark, false), coalesce(a.battles, false), coalesce(a.rest, false), coalesce(a.ark_lead, false), coalesce(a.ark_dl, false),
         coalesce(a.kingdoms, '{}'::int[])
  from auth.users u
  left join public.leaderboard lb on lb.user_id = u.id
  left join public.user_access a on a.user_id = u.id
  order by u.created_at desc;
end $$;
grant execute on function public.admin_users() to authenticated;

-- 4) Geschützter Speicher für die Downloader-Datei (nicht öffentlich, max. 50 MB)
insert into storage.buckets (id, name, public, file_size_limit)
values ('ark-dl', 'ark-dl', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists ark_dl_read   on storage.objects;
drop policy if exists ark_dl_insert on storage.objects;
drop policy if exists ark_dl_update on storage.objects;
drop policy if exists ark_dl_delete on storage.objects;
create policy ark_dl_read   on storage.objects for select to authenticated using (bucket_id = 'ark-dl' and public.acc('ark_dl'));
create policy ark_dl_insert on storage.objects for insert to authenticated with check (bucket_id = 'ark-dl' and public.is_admin());
create policy ark_dl_update on storage.objects for update to authenticated using (bucket_id = 'ark-dl' and public.is_admin()) with check (bucket_id = 'ark-dl' and public.is_admin());
create policy ark_dl_delete on storage.objects for delete to authenticated using (bucket_id = 'ark-dl' and public.is_admin());

select 'Ark Downloader eingerichtet ✓' as status;
