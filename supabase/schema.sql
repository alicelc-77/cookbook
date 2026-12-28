-- The database of Cook Book, for a Supabase project on the free plan. It can be run again: nothing that exists is thrown away.
-- The app talks to it straight from the browser with a public key, so these rules are what keeps cook books private.

-- Everything someone saves: one row for each recipe, day, cook book, setting and so on, as the app keeps it (see logic.js).
create table if not exists public.docs (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  part text not null check (part in ('user', 'plan', 'books', 'app', 'list', 'people')),
  id text not null check (length(id) between 1 and 200),
  doc jsonb not null check (octet_length(doc::text) < 4000000),
  changed_at timestamptz not null default now(),
  primary key (owner, part, id)
);
create or replace function public.touch() returns trigger language plpgsql set search_path = '' as $$ begin new.changed_at = now(); return new; end $$;
drop trigger if exists touch on public.docs;
create trigger touch before update on public.docs for each row execute function public.touch();

-- The id of an invitation is the secret in its link.
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references auth.users on delete cascade,
  email text not null check (length(email) between 6 and 120),
  book text,
  made_at timestamptz not null default now(),
  taken_by uuid references auth.users on delete set null,
  taken_at timestamptz
);
create index if not exists invites_sender on public.invites (sender, made_at);
create index if not exists invites_taken on public.invites (taken_by);

-- One row for two people, the lower id first.
create table if not exists public.friends (
  a uuid not null references auth.users on delete cascade,
  b uuid not null references auth.users on delete cascade,
  since timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists friends_b on public.friends (b);

alter table public.docs enable row level security;
alter table public.invites enable row level security; -- no rules for these two: only the functions below reach them
alter table public.friends enable row level security;
revoke all on public.docs, public.invites, public.friends from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
drop policy if exists "Everyone their own" on public.docs;
create policy "Everyone their own" on public.docs for all to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

create or replace function public.make_invite(to_email text, book_id text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); made uuid; title text;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- two at once can't both be the last of the day
  if (select count(*) from public.invites i where i.sender = me and i.made_at > now() - interval '1 day') >= 15 then raise exception 'too many invitations today'; end if;
  select d.doc ->> 'name' into title from public.docs d where d.owner = me and d.part = 'books' and d.id = book_id;
  insert into public.invites (sender, email, book) values (me, lower(trim(to_email)), left(title, 60)) returning id into made;
  return json_build_object('id', made, 'book', title, 'sender', (select d.doc ->> 'name' from public.docs d where d.owner = me and d.part = 'app' and d.id = 'profile'));
end $$;

-- What the page behind the link shows. Whoever has the link may see it, for 14 days or until somebody joined with it.
create or replace function public.see_invite(invite uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('from', left(coalesce(p.doc ->> 'name', 'A friend'), 40), 'face', p.doc ->> 'me', 'book', i.book, 'email', i.email)
  from public.invites i left join public.docs p on p.owner = i.sender and p.part = 'app' and p.id = 'profile'
  where i.id = invite and i.taken_by is null and i.made_at > now() - interval '14 days'
$$;

create or replace function public.take_invite(invite uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); host uuid;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  update public.invites i set taken_by = me, taken_at = now()
    where i.id = invite and i.sender <> me and i.taken_by is null and i.made_at > now() - interval '14 days' returning i.sender into host;
  if host is null then return false; end if;
  insert into public.friends (a, b) values (least(me, host), greatest(me, host)) on conflict do nothing;
  return true;
end $$;

-- My friends, with the address I invited them at, so that the app finds them in its list.
create or replace function public.my_friends() returns table (id uuid, name text, face text, mail text)
language sql stable security definer set search_path = '' as $$
  select f.id, left(p.doc ->> 'name', 40), p.doc ->> 'me', (select i.email from public.invites i where i.sender = auth.uid() and i.taken_by = f.id order by i.taken_at desc limit 1)
  from (select case when a = auth.uid() then b else a end as id from public.friends where auth.uid() in (a, b)) f
  left join public.docs p on p.owner = f.id and p.part = 'app' and p.id = 'profile'
$$;
create or replace function public.drop_friend(friend uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.friends where a = least(auth.uid(), friend) and b = greatest(auth.uid(), friend)
$$;

-- The recipes of a friend: what is needed to cook them. Notes, ratings, plans and lists stay private, and what they copied from
-- somebody else stays out. A row without an id means that this friend also has the recipes the first cook book came with.
create or replace function public.friend_recipes(friend uuid) returns table (id text, doc jsonb)
language sql stable security definer set search_path = '' as $$
  select d.id, (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(d.doc) as x(k, v) where k in ('made', 'edit', 'image', 'at', 'binned'))
  from public.docs d
  where d.owner = friend and d.part = 'user' and not d.doc ? 'by' and d.doc ?| array['made', 'edit', 'image', 'binned']
    and exists (select 1 from public.friends f where f.a = least(auth.uid(), friend) and f.b = greatest(auth.uid(), friend))
  union all
  select '', '{}'::jsonb from public.docs d
  where d.owner = friend and d.part = 'app' and d.id = 'account' and d.doc ->> 'fresh' = 'false'
    and exists (select 1 from public.friends f where f.a = least(auth.uid(), friend) and f.b = greatest(auth.uid(), friend))
$$;

-- A free project goes to sleep after a week without visitors. The app calls this once a day.
create or replace function public.awake() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.docs) or true $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.see_invite(uuid), public.awake() to anon, authenticated;
grant execute on function public.make_invite(text, text), public.take_invite(uuid), public.my_friends(), public.drop_friend(uuid), public.friend_recipes(uuid) to authenticated;
