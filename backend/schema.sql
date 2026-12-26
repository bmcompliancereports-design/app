-- CASA RSVP database for Supabase (or any Postgres behind PostgREST).
-- Tables are closed to the public; guests and hosts reach them only through the functions below.
-- After running this once:
--   insert into casa_host (key_hash) values (encode(sha256(convert_to('A LONG PRIVATE PHRASE','UTF8')),'hex'));
--   then put the project URL and publishable key in js/wedding.js -> rsvp.
create table if not exists casa_guests (
  code text primary key, name text not null check (length(name) between 1 and 80),
  seats int not null default 1 check (seats between 1 and 12), created_at timestamptz not null default now());
create table if not exists casa_replies (
  code text primary key references casa_guests(code) on delete cascade,
  attend text check (attend in ('yes','no')), companions text[] not null default '{}',
  diet text not null default '' check (length(diet) <= 160), message text not null default '' check (length(message) <= 400),
  at timestamptz not null default now());
create table if not exists casa_host (id int primary key default 1 check (id = 1), key_hash text not null, closes_at timestamptz);

alter table casa_guests enable row level security;
alter table casa_replies enable row level security;
alter table casa_host enable row level security;
revoke all on casa_guests, casa_replies, casa_host from public, anon, authenticated;

create or replace function casa_guest(p_code text) returns json language sql stable security definer set search_path = public, pg_temp as $$
  select json_build_object('name', g.name, 'seats', g.seats, 'reply',
    case when r.code is null then null else json_build_object('attend', r.attend, 'companions', r.companions, 'diet', r.diet, 'message', r.message) end)
  from casa_guests g left join casa_replies r using (code) where g.code = upper(trim(p_code)) $$;

-- One row per invitation: sending twice edits the same reply. Seats are enforced here, not only on the page.
create or replace function casa_reply(p_code text, p_attend text, p_companions text[], p_diet text, p_message text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare g casa_guests; c text[]; begin
  select * into g from casa_guests where code = upper(trim(p_code)); if not found then raise exception 'unknown code'; end if;
  if p_attend not in ('yes','no','note') or p_attend is null then raise exception 'bad reply'; end if;
  if p_attend = 'note' then
    insert into casa_replies (code, message) values (g.code, left(coalesce(p_message,''),400))
      on conflict (code) do update set message = excluded.message, at = now();
    return json_build_object('ok', true);
  end if;
  if exists (select 1 from casa_host where closes_at < now()) then raise exception 'closed'; end if;
  select coalesce(array_agg(left(trim(x),80)), '{}') into c from unnest(case when p_attend = 'yes' then p_companions else '{}' end) x where trim(x) <> '';
  if 1 + cardinality(c) > g.seats and p_attend = 'yes' then raise exception 'seats'; end if;
  insert into casa_replies (code, attend, companions, diet, message)
    values (g.code, p_attend, c, case when p_attend = 'yes' then left(coalesce(p_diet,''),160) else '' end, left(coalesce(p_message,''),400))
    on conflict (code) do update set attend = excluded.attend, companions = excluded.companions, diet = excluded.diet, message = excluded.message, at = now();
  return json_build_object('ok', true);
end $$;

-- The public greeting book: name and message only.
create or replace function casa_greetings() returns json language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(json_agg(t), '[]') from (select g.name, r.message from casa_replies r join casa_guests g using (code) where r.message <> '' order by r.at desc limit 200) t $$;

create or replace function casa_is_host(p_key text) returns void language plpgsql stable security definer set search_path = public, pg_temp as $$
begin if not exists (select 1 from casa_host where key_hash = encode(sha256(convert_to(coalesce(p_key,''),'UTF8')),'hex')) then raise exception 'host key'; end if; end $$;

create or replace function casa_host_list(p_key text) returns json language plpgsql stable security definer set search_path = public, pg_temp as $$
begin perform casa_is_host(p_key);
  return (select coalesce(json_agg(t), '[]') from (select g.code, g.name, g.seats, r.attend, coalesce(r.companions,'{}') as companions, r.diet, r.message, r.at
    from casa_guests g left join casa_replies r using (code) order by r.at desc nulls last, g.name) t); end $$;

create or replace function casa_host_add(p_key text, p_name text, p_seats int) returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare c text; begin perform casa_is_host(p_key);
  c := upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
  insert into casa_guests (code, name, seats) values (c, trim(p_name), p_seats); return c; end $$;

revoke execute on function casa_guest(text), casa_reply(text,text,text[],text,text), casa_greetings(), casa_is_host(text), casa_host_list(text), casa_host_add(text,text,int) from public, anon, authenticated;
grant execute on function casa_guest(text), casa_reply(text,text,text[],text,text), casa_greetings(), casa_host_list(text), casa_host_add(text,text,int) to anon, authenticated;
