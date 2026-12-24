-- NAMAMASKO PO! / KAPITBATI — Release 01 schema.
-- Rule: everything a resident sends is private until an admin approves it.

create type public.greeting_status as enum ('pending', 'approved', 'rejected');

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.greetings (
  id          uuid primary key default gen_random_uuid(),
  -- What the sender calls themselves. Never proof of who they are; see name_source.
  name        text not null check (char_length(btrim(name)) between 1 and 40),
  name_source text not null default 'self_declared' check (name_source in ('self_declared', 'verified')),
  -- Opaque and unguessable. The only thing a shared link carries.
  share_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  message     text not null check (char_length(message) between 4 and 240),
  status      public.greeting_status not null default 'pending',
  featured    boolean not null default false,
  flags       text[] not null default '{}',
  created_at  timestamptz not null default now(),
  approved_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);
create index greetings_wall_idx  on public.greetings (approved_at desc, id) where status = 'approved';
create index greetings_queue_idx on public.greetings (status, created_at);

create table public.official_portraits (
  id         uuid primary key default gen_random_uuid(),
  body       text not null check (body in ('SB', 'SK')),
  path       text not null unique,
  alt        text not null check (char_length(alt) between 4 and 200),
  width      int  not null check (width  between 1 and 8000),
  height     int  not null check (height between 1 and 8000),
  tone       text not null default '#8a7f6d' check (tone ~ '^#[0-9a-f]{6}$'),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.public_photos (
  id         uuid primary key default gen_random_uuid(),
  path       text not null unique,
  alt        text not null check (char_length(alt) between 4 and 200),
  width      int  not null check (width  between 1 and 8000),
  height     int  not null check (height between 1 and 8000),
  tone       text not null default '#8a7f6d' check (tone ~ '^#[0-9a-f]{6}$'),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id               int primary key default 1 check (id = 1),
  submissions_open boolean not null default true,
  season           text not null default 'christmas2026' check (season in ('christmas2026', 'newyear2027'))
);
insert into public.site_settings (id) values (1);

-- Rate limiting. Holds a keyed hash, never an IP address, and forgets it within a day.
create table public.submission_throttle (
  fingerprint text not null,
  created_at  timestamptz not null default now()
);
create index submission_throttle_idx on public.submission_throttle (fingerprint, created_at);

-- ---------------------------------------------------------------- helpers

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

create function public.stamp_review() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_by := auth.uid();
    new.approved_at := case when new.status = 'approved' then now() end;
    if new.status <> 'approved' then new.featured := false; end if;
  end if;
  return new;
end $$;
create trigger greetings_stamp before update on public.greetings
  for each row execute function public.stamp_review();

-- The only way in for a new greeting. Callable by the server alone, so the
-- PII guard cannot be bypassed by calling the REST API directly.
create function public.submit_greeting(
  p_name text, p_message text, p_flags text[], p_fingerprint text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare token text;
begin
  if not (select submissions_open from public.site_settings where id = 1) then
    return jsonb_build_object('status', 'closed');
  end if;

  -- Serialise per sender so parallel requests cannot slip past the count.
  perform pg_advisory_xact_lock(hashtextextended(p_fingerprint, 0));
  delete from public.submission_throttle where created_at < now() - interval '1 day';

  -- Generous on purpose: households and mobile carriers share one address.
  if (select count(*) from public.submission_throttle
      where fingerprint = p_fingerprint and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('status', 'throttled');
  end if;
  insert into public.submission_throttle (fingerprint) values (p_fingerprint);

  insert into public.greetings (name, message, flags)
  values (p_name, p_message, p_flags) returning share_token into token;
  return jsonb_build_object('status', 'ok', 'token', token);
end $$;

-- ---------------------------------------------------------------- privileges

revoke all on all tables in schema public from anon, authenticated;
revoke execute on function public.submit_greeting(text, text, text[], text) from public, anon, authenticated;
revoke execute on function public.stamp_review() from public, anon, authenticated;
grant  execute on function public.submit_greeting(text, text, text[], text) to service_role;
grant  execute on function public.is_admin() to anon, authenticated;
grant  all on all tables in schema public to service_role;

alter table public.admins              enable row level security;
alter table public.greetings           enable row level security;
alter table public.official_portraits  enable row level security;
alter table public.public_photos       enable row level security;
alter table public.site_settings       enable row level security;
alter table public.submission_throttle enable row level security;

-- Public visitors: approved rows, and only the columns that are shown.
grant select (id, name, message, status, featured, approved_at) on public.greetings to anon;
grant select (id, body, alt, width, height, tone, approved, created_at) on public.official_portraits to anon;
grant select (id, alt, width, height, tone, approved, created_at) on public.public_photos to anon;
grant select on public.site_settings to anon;

-- Admins: may decide and feature. No one may rewrite a resident's words.
grant select, delete on public.greetings to authenticated;
grant update (status, featured) on public.greetings to authenticated;
grant select, insert, delete on public.official_portraits, public.public_photos to authenticated;
grant update (approved) on public.official_portraits, public.public_photos to authenticated;
grant select, update (submissions_open, season) on public.site_settings to authenticated;

create policy "approved greetings are public" on public.greetings for select to anon using (status = 'approved');
create policy "admins read greetings"   on public.greetings for select to authenticated using ((select public.is_admin()));
create policy "admins review greetings" on public.greetings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete greetings" on public.greetings for delete to authenticated using ((select public.is_admin()));

create policy "approved portraits are public" on public.official_portraits for select to anon using (approved);
create policy "admins manage portraits" on public.official_portraits for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "approved photos are public" on public.public_photos for select to anon using (approved);
create policy "admins manage photos" on public.public_photos for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "settings are public" on public.site_settings for select to anon, authenticated using (true);
create policy "admins change settings" on public.site_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------------------------------------------------------------- storage
-- Private bucket. The site serves a file only after checking it is approved.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 4194304, array['image/webp', 'image/jpeg']);

create policy "admins read photo files"   on storage.objects for select to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
create policy "admins add photo files"    on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "admins delete photo files" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
