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
alter table public.invites alter column email drop not null; -- a friend who is asked to share a home needs no address
alter table public.invites add column if not exists kind text not null default 'friend';
alter table public.invites drop constraint if exists invites_kind_check;
alter table public.invites add constraint invites_kind_check check (kind in ('friend', 'home', 'open')); -- open: one link for all friends, until its owner makes a new one
create unique index if not exists invites_open on public.invites (sender) where kind = 'open';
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

-- People who cook together share a home. The week and the shopping list of a home are those of its host.
create table if not exists public.homes (id uuid primary key default gen_random_uuid(), host uuid not null references auth.users on delete cascade);
create index if not exists homes_host on public.homes (host);
create table if not exists public.mates (
  person uuid primary key references auth.users on delete cascade, -- so that nobody lives in two homes
  home uuid not null references public.homes on delete cascade,
  since timestamptz not null default now()
);
create index if not exists mates_home on public.mates (home);

-- The friends somebody shares a cook book with. The people at home are not in here.
create table if not exists public.book_people (
  owner uuid not null references auth.users on delete cascade,
  book text not null check (length(book) between 1 and 200),
  person uuid not null references auth.users on delete cascade,
  primary key (owner, book, person), check (owner <> person)
);
create index if not exists book_people_person on public.book_people (person);

alter table public.homes enable row level security; -- the same for these three: only through the functions
alter table public.mates enable row level security;
alter table public.book_people enable row level security;
revoke all on public.homes, public.mates, public.book_people from anon, authenticated;
alter table public.docs enable row level security;
alter table public.invites enable row level security; -- no rules for these two: only the functions below reach them
alter table public.friends enable row level security;
revoke all on public.docs, public.invites, public.friends from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
drop policy if exists "Everyone their own" on public.docs;
create policy "Everyone their own" on public.docs for all to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

drop function if exists public.make_invite(text, text);
create or replace function public.make_invite(to_email text, book_id text default null, as_home boolean default false) returns json
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); made uuid; title text;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- two at once can't both be the last of the day
  if (select count(*) from public.invites i where i.sender = me and i.kind <> 'open' and i.made_at > now() - interval '1 day') >= 15 then raise exception 'too many invitations today'; end if;
  if not as_home then select d.doc ->> 'name' into title from public.docs d where d.owner = me and d.part = 'books' and d.id = book_id; end if;
  insert into public.invites (sender, email, book, kind) values (me, nullif(lower(trim(to_email)), ''), left(title, 60), case when as_home then 'home' else 'friend' end) returning id into made;
  return json_build_object('id', made, 'book', title, 'home', as_home, 'sender', (select d.doc ->> 'name' from public.docs d where d.owner = me and d.part = 'app' and d.id = 'profile'));
end $$;

-- My one link for all friends. A fresh one makes the old one stop working; who joined with it stays a friend.
create or replace function public.my_link(fresh boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); made uuid;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if fresh then delete from public.invites i where i.sender = me and i.kind = 'open'; end if;
  select i.id into made from public.invites i where i.sender = me and i.kind = 'open';
  if made is null then insert into public.invites (sender, kind) values (me, 'open') returning id into made; end if;
  return made;
end $$;

-- What the page behind a link shows. Whoever has the link may see it, for 14 days or until somebody joined with it, and the link for
-- all friends always.
create or replace function public.see_invite(invite uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('from', left(coalesce(p.doc ->> 'name', 'A friend'), 40), 'face', p.doc ->> 'me', 'book', i.book, 'email', i.email, 'home', i.kind = 'home',
    'mine', coalesce(i.sender = auth.uid(), false), 'known', exists (select 1 from public.friends f where f.a = least(auth.uid(), i.sender) and f.b = greatest(auth.uid(), i.sender)))
  from public.invites i left join public.docs p on p.owner = i.sender and p.part = 'app' and p.id = 'profile'
  where i.id = invite and (i.kind = 'open' or i.taken_by is null and i.made_at > now() - interval '14 days')
$$;

create or replace function public.take_invite(invite uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); host uuid; what text; place uuid; mine uuid;
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  select i.sender into host from public.invites i where i.id = invite and i.kind = 'open' and i.sender <> me;
  if host is not null then insert into public.friends (a, b) values (least(me, host), greatest(me, host)) on conflict do nothing; return true; end if;
  update public.invites i set taken_by = me, taken_at = now()
    where i.id = invite and i.kind <> 'open' and i.sender <> me and i.taken_by is null and i.made_at > now() - interval '14 days' returning i.sender, i.kind into host, what;
  if host is null then return false; end if;
  insert into public.friends (a, b) values (least(me, host), greatest(me, host)) on conflict do nothing;
  if what <> 'home' then return true; end if;
  perform pg_advisory_xact_lock(hashtextextended('homes', 0)); -- one change to the homes at a time
  select m.home into mine from public.mates m where m.person = me; select m.home into place from public.mates m where m.person = host;
  if mine is not null and mine = place then return true; end if;
  if mine is not null then raise exception 'already in a home'; end if;
  if place is null then
    insert into public.homes (host) values (host) returning id into place; insert into public.mates (person, home) values (host, place);
  elsif (select count(*) from public.mates m where m.home = place) >= 6 then raise exception 'this home is full'; end if;
  insert into public.mates (person, home) values (me, place);
  delete from public.book_people b using public.mates x, public.mates y where x.home = place and y.home = place and b.owner = x.person and b.person = y.person;
  insert into public.docs (owner, part, id, doc) -- what was already planned and on the list comes along
    select h.host, d.part, d.id, d.doc from public.docs d, public.homes h where h.id = place and h.host <> me and d.owner = me and d.part in ('plan', 'list') on conflict do nothing;
  return true;
end $$;

-- My friends, with the address I invited them at, so that the app finds them in its list.
create or replace function public.my_friends() returns table (id uuid, name text, face text, mail text)
language sql stable security definer set search_path = '' as $$
  select f.id, left(p.doc ->> 'name', 40), p.doc ->> 'me', (select i.email from public.invites i where i.sender = auth.uid() and i.email is not null
    and (i.taken_by = f.id or i.email = (select lower(u.email) from auth.users u where u.id = f.id)) order by i.taken_at desc nulls last limit 1)
  from (select case when a = auth.uid() then b else a end as id from public.friends where auth.uid() in (a, b)) f
  left join public.docs p on p.owner = f.id and p.part = 'app' and p.id = 'profile'
$$;
create or replace function public.drop_friend(friend uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.book_people where (owner = auth.uid() and person = friend) or (owner = friend and person = auth.uid());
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

-- Homes and shared cook books. These first ones are only for the functions below.
create or replace function public.lives_with(x uuid, y uuid) returns boolean language sql stable set search_path = '' as $$
  select x <> y and exists (select 1 from public.mates a join public.mates b on b.home = a.home where a.person = x and b.person = y)
$$;
create or replace function public.private_parts() returns text[] language sql immutable set search_path = '' as $$ select array['fav', 'rating', 'done', 'eat', 'lighter', 'adds', 'plain', 'notes', 'note'] $$;
create or replace function public.is_recipe(d jsonb) returns boolean language sql immutable set search_path = '' as $$ select d ?| array['made', 'edit'] $$;
create or replace function public.card(who uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', who, 'name', left(coalesce((select d.doc ->> 'name' from public.docs d where d.owner = who and d.part = 'app' and d.id = 'profile'), 'A friend'), 40),
    'face', (select d.doc ->> 'me' from public.docs d where d.owner = who and d.part = 'app' and d.id = 'profile'))
$$;

-- Who I live with, and every cook book with friends in it that I may see: mine, those of the people at home, and those I was
-- added to.
create or replace function public.my_home() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'host', (select h.host from public.homes h join public.mates m on m.home = h.id where m.person = auth.uid()),
    'mates', coalesce((select jsonb_agg(public.card(b.person) order by b.since, b.person) from public.mates a join public.mates b on b.home = a.home where a.person = auth.uid() and b.person <> a.person), '[]'::jsonb),
    'books', coalesce((select jsonb_agg(public.card(x.owner) || jsonb_build_object('owner', x.owner, 'id', x.book, 'people', x.people) order by x.owner, x.book)
      from (select p.owner, p.book, jsonb_agg(public.card(p.person) order by p.person) as people, bool_or(p.person = auth.uid()) as inside from public.book_people p group by 1, 2) x
      where x.owner = auth.uid() or x.inside or public.lives_with(x.owner, auth.uid())), '[]'::jsonb))
$$;

-- What I may read of others: recipes, notes and cook books of the people I live with, the week and list of our host, cook books
-- I was added to, and as part "guest" the recipes in shared cook books that belong to neither me nor my home.
create or replace function public.near_docs(since timestamptz default null) returns table (owner uuid, part text, id text, doc jsonb, changed_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with me as (select auth.uid() as id),
  home as (select b.person from public.mates a join public.mates b on b.home = a.home, me where a.person = me.id and b.person <> me.id),
  shared as (select p.owner, p.book, array_agg(p.person) as people from public.book_people p group by 1, 2
    having p.owner = (select id from me) or bool_or(p.person = (select id from me)) or p.owner in (select person from home)),
  open as (select s.owner, s.people, d.doc, d.changed_at from shared s join public.docs d on d.owner = s.owner and d.part = 'books' and d.id = s.book where not coalesce((d.doc ->> 'deleted')::boolean, false)),
  all_rows as (
    select d.owner, d.part, d.id, case when public.is_recipe(d.doc) then d.doc - array['fav', 'rating', 'done', 'eat', 'lighter', 'adds', 'plain', 'note'] else jsonb_build_object('notes', d.doc -> 'notes') end as doc, d.changed_at
      from public.docs d where d.owner in (select person from home) and d.part = 'user' and (public.is_recipe(d.doc) or d.doc ? 'notes')
    union all select d.owner, d.part, d.id, d.doc - 'with', d.changed_at from public.docs d where d.part = 'books' and (d.owner in (select person from home)
      or exists (select 1 from public.book_people p, me where p.owner = d.owner and p.book = d.id and p.person = me.id))
    union all select d.owner, d.part, d.id, d.doc, d.changed_at from public.docs d where d.part in ('plan', 'list') and d.owner in (select person from home)
      and d.owner = (select h.host from public.homes h join public.mates m on m.home = h.id, me where m.person = me.id)
    union all select g.owner, 'guest', g.id, g.doc, g.changed_at from (
      select distinct on (d.owner, d.id) d.owner, d.id, d.doc - public.private_parts() as doc, greatest(d.changed_at, o.changed_at) as changed_at
      from open o join public.docs d on d.part = 'user' and public.is_recipe(d.doc) and o.doc -> 'recipes' ? d.id
        and (d.owner = o.owner or d.owner = any (o.people) or public.lives_with(o.owner, d.owner))
      where d.owner <> (select id from me) and d.owner not in (select person from home) order by d.owner, d.id, o.changed_at desc) g
  )
  select r.owner, r.part, r.id, r.doc, r.changed_at from all_rows r where since is null or r.changed_at > since
$$;

-- A change to a recipe, the week or the list of the home. Ratings, notes and favourites can't be reached.
create or replace function public.near_save(owner_id uuid, in_part text, doc_id text, new_doc jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not public.lives_with(me, owner_id) then raise exception 'not your home' using errcode = '42501'; end if;
  if in_part = 'user' then
    update public.docs d set doc = d.doc || (new_doc - public.private_parts() - 'of') where d.owner = owner_id and d.part = 'user' and d.id = doc_id and public.is_recipe(d.doc);
  elsif in_part in ('plan', 'list') and exists (select 1 from public.homes h join public.mates m on m.home = h.id where m.person = me and h.host = owner_id) then
    insert into public.docs (owner, part, id, doc) values (owner_id, in_part, doc_id, new_doc) on conflict (owner, part, id) do update set doc = excluded.doc;
  else raise exception 'not yours to change' using errcode = '42501'; end if;
end $$;

-- Cook books that more people can change take what was added and taken out, so that two people at once don't undo each other.
-- The owner may do everything. At home others can rename or delete it too, until friends are in it. Friends add and take out recipes.
create or replace function public.edit_book(owner_id uuid, book_id text, patch jsonb, added text[], cut text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); may text[]; has_friends boolean := exists (select 1 from public.book_people p where p.owner = owner_id and p.book = book_id);
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  if me = owner_id then may := array['name', 'with', 'deleted'];
  elsif public.lives_with(me, owner_id) and not has_friends then may := array['name', 'deleted'];
  elsif exists (select 1 from public.book_people p where p.owner = owner_id and p.book = book_id and p.person = me) then may := array[]::text[];
  else raise exception 'not yours to change' using errcode = '42501'; end if;
  update public.docs d set doc = d.doc || coalesce((select jsonb_object_agg(k, v) from jsonb_each(patch) x(k, v) where k = any (may)), '{}'::jsonb)
    || jsonb_build_object('recipes', coalesce((select jsonb_agg(z.r order by z.n) from (
      select r, n from jsonb_array_elements_text(coalesce(d.doc -> 'recipes', '[]'::jsonb)) with ordinality o(r, n) where not r = any (cut)
      union all select a, 100000 + n from unnest(added) with ordinality u(a, n) where not coalesce(d.doc -> 'recipes', '[]'::jsonb) ? a and length(a) <= 200) z), '[]'::jsonb))
    where d.owner = owner_id and d.part = 'books' and d.id = book_id;
  if me = owner_id and patch ->> 'deleted' = 'true' then delete from public.book_people p where p.owner = me and p.book = book_id; end if;
end $$;

-- Sets which friends are in one of my cook books.
create or replace function public.share_book(book_id text, friends_in uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  delete from public.book_people p where p.owner = me and p.book = book_id and not p.person = any (friends_in);
  insert into public.book_people (owner, book, person) select me, book_id, f.id from (select case when a = me then b else a end as id from public.friends where me in (a, b)) f
    where f.id = any (friends_in) and not public.lives_with(me, f.id) and exists (select 1 from public.docs d where d.owner = me and d.part = 'books' and d.id = book_id) on conflict do nothing;
end $$;

-- Everybody keeps the recipes and the cook books of the home, and whoever isn't the host gets a copy of the week and the list.
create or replace function public.copy_home(giver uuid, taker uuid) returns void language sql set search_path = '' as $$
  insert into public.docs as t (owner, part, id, doc) select taker, 'user', d.id, d.doc - public.private_parts() from public.docs d
    where d.owner = giver and d.part = 'user' and public.is_recipe(d.doc) and not coalesce((d.doc ->> 'binned')::boolean, false)
    on conflict (owner, part, id) do update set doc = excluded.doc || t.doc where not public.is_recipe(t.doc);
  insert into public.docs as t (owner, part, id, doc) select taker, 'books', d.id, d.doc - 'with' from public.docs d
    where d.owner = giver and d.part = 'books' and not coalesce((d.doc ->> 'deleted')::boolean, false) and not exists (select 1 from public.book_people p where p.owner = giver and p.book = d.id) on conflict do nothing
$$;
create or replace function public.copy_week(giver uuid, taker uuid) returns void language sql set search_path = '' as $$
  delete from public.docs where owner = taker and part in ('plan', 'list');
  insert into public.docs (owner, part, id, doc) select taker, d.part, d.id, d.doc from public.docs d where d.owner = giver and d.part in ('plan', 'list')
$$;
create or replace function public.leave_home() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); place uuid; head uuid; m uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('homes', 0));
  select a.home, h.host into place, head from public.mates a join public.homes h on h.id = a.home where a.person = me; if place is null then return; end if;
  for m in select x.person from public.mates x where x.home = place and x.person <> me order by x.since, x.person loop
    perform public.copy_home(m, me); perform public.copy_home(me, m);
  end loop;
  if head = me then
    select x.person into head from public.mates x where x.home = place and x.person <> me order by x.since, x.person limit 1;
    if head is not null then perform public.copy_week(me, head); update public.homes set host = head where id = place; end if;
  else perform public.copy_week(head, me); end if;
  delete from public.mates where person = me;
  if (select count(*) from public.mates x where x.home = place) < 2 then delete from public.homes where id = place; end if;
end $$;

-- A free project goes to sleep after a week without visitors. The app calls this once a day.
create or replace function public.awake() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.docs) or true $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.see_invite(uuid), public.awake() to anon, authenticated;
grant execute on function public.make_invite(text, text, boolean), public.my_link(boolean), public.take_invite(uuid), public.my_friends(), public.drop_friend(uuid), public.friend_recipes(uuid),
  public.my_home(), public.near_docs(timestamptz), public.near_save(uuid, text, text, jsonb), public.edit_book(uuid, text, jsonb, text[], text[]), public.share_book(text, uuid[]), public.leave_home() to authenticated;
