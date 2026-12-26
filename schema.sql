-- Run once in Supabase > SQL Editor
create table admins (user_id uuid primary key references auth.users on delete cascade);

create table registrations (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  code text not null, tour text not null, team text not null,
  name text not null, email text not null, phone text not null, role text, rank text,
  players jsonb not null check (jsonb_array_length(players) in (1,5)),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create unique index one_team on registrations (tour, lower(team)) where team <> 'Solo';

create table reg_players (
  reg_id bigint references registrations on delete cascade,
  tour text, gid text, ign text, primary key (tour, gid)
);

create function is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create function add_players() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into reg_players select new.id, new.tour, p->>'gid', p->>'ign' from jsonb_array_elements(new.players) p;
  return new;
end $$;
create trigger add_players after insert on registrations for each row execute function add_players();

alter table admins enable row level security;
alter table registrations enable row level security;
alter table reg_players enable row level security;
revoke all on admins, registrations, reg_players from anon, authenticated;
grant select, insert, update, delete on registrations to authenticated;

create policy own_insert on registrations for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy own_read on registrations for select to authenticated using (user_id = auth.uid() or is_admin());
create policy admin_update on registrations for update to authenticated using (is_admin()) with check (is_admin());
create policy admin_delete on registrations for delete to authenticated using (is_admin());

-- Public directory: only safe columns of approved players
create view public_players as
  select p.ign, r.team from reg_players p join registrations r on r.id = p.reg_id where r.status = 'approved';
revoke all on public_players from anon, authenticated;
grant select on public_players to anon, authenticated;
