-- Cole no SQL Editor do Supabase e clique em Run.
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('dono','professor','aluno')),
  name text not null,
  email text not null unique,
  data jsonb not null default '{}'::jsonb
);
alter table public.perfis enable row level security;

create or replace function public.sou_dono() returns boolean
language sql security definer set search_path = public as
$$ select exists (select 1 from public.perfis where id = auth.uid() and role = 'dono') $$;

drop policy if exists "ler perfil" on public.perfis;
create policy "ler perfil" on public.perfis for select to authenticated
using (id = auth.uid() or public.sou_dono());
revoke insert, update, delete on public.perfis from anon, authenticated;
grant select on public.perfis to authenticated;

-- TROQUE o e-mail pelo do dono (criado antes em Authentication > Users).
insert into public.perfis (id, role, name, email)
select id, 'dono', 'Administrador', email from auth.users
where email = lower('EMAIL_DO_DONO')
on conflict (id) do update set role = 'dono';
