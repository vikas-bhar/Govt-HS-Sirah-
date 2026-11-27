-- Run in Supabase SQL Editor. Site content is public-read, admin-write.
create table if not exists public.site_content (
  id smallint primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.admin_users enable row level security;
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;
revoke insert, update, delete on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;

drop policy if exists "Published site content is readable" on public.site_content;
create policy "Published site content is readable"
  on public.site_content for select to anon, authenticated using (true);

drop policy if exists "Site admins can update site content" on public.site_content;
create policy "Site admins can update site content"
  on public.site_content for update to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin() and (updated_by is null or updated_by = auth.uid()));

drop policy if exists "Admins can read their own membership" on public.admin_users;
create policy "Admins can read their own membership"
  on public.admin_users for select to authenticated using (user_id = auth.uid());

-- Public photos are served from a public bucket; only site admins may upload/change/delete.
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('school-media', 'school-media', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "School media is publicly readable" on storage.objects;
create policy "School media is publicly readable"
  on storage.objects for select to anon, authenticated using (bucket_id = 'school-media');

drop policy if exists "Site admins can upload school media" on storage.objects;
create policy "Site admins can upload school media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'school-media' and public.is_site_admin());

drop policy if exists "Site admins can update school media" on storage.objects;
create policy "Site admins can update school media"
  on storage.objects for update to authenticated
  using (bucket_id = 'school-media' and public.is_site_admin())
  with check (bucket_id = 'school-media' and public.is_site_admin());

drop policy if exists "Site admins can delete school media" on storage.objects;
create policy "Site admins can delete school media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'school-media' and public.is_site_admin());

-- The initial admin account is invited from Supabase Dashboard, then granted by inserting
-- its auth.users.id into public.admin_users. Never expose the service-role key in the website.
