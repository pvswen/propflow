-- PropFlow migration: proposal tracking, templates, sharing and acceptance.
-- Run this in the Supabase SQL Editor for projects created before these fields existed.

alter table public.proposals add column if not exists status text not null default 'draft';
alter table public.proposals add column if not exists template_niche text not null default 'general';
alter table public.proposals add column if not exists tone text not null default 'consultivo';
alter table public.proposals add column if not exists share_token text unique;
alter table public.proposals add column if not exists share_enabled boolean not null default false;
alter table public.proposals add column if not exists view_count integer not null default 0;
alter table public.proposals add column if not exists last_viewed_at timestamptz;
alter table public.proposals add column if not exists approved_at timestamptz;
alter table public.proposals add column if not exists approved_by_name text;
alter table public.proposals add column if not exists approved_by_email text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'proposals_status_check'
      and conrelid = 'public.proposals'::regclass
  ) then
    alter table public.proposals
      add constraint proposals_status_check
      check (status in ('draft', 'sent', 'viewed', 'approved', 'rejected'));
  end if;
end $$;

drop policy if exists "Usuarios podem ver suas proprias propostas" on public.proposals;
create policy "Usuarios podem ver suas proprias propostas"
on public.proposals
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Usuarios podem criar suas proprias propostas" on public.proposals;
create policy "Usuarios podem criar suas proprias propostas"
on public.proposals
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Usuarios podem atualizar suas proprias propostas" on public.proposals;
create policy "Usuarios podem atualizar suas proprias propostas"
on public.proposals
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Usuarios podem excluir suas proprias propostas" on public.proposals;
create policy "Usuarios podem excluir suas proprias propostas"
on public.proposals
for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Propostas compartilhadas sao publicas" on public.proposals;
create policy "Propostas compartilhadas sao publicas"
on public.proposals
for select
to anon, authenticated
using (share_enabled = true and share_token is not null);

drop policy if exists "Visitantes podem registrar visualizacao e aceite" on public.proposals;
create policy "Visitantes podem registrar visualizacao e aceite"
on public.proposals
for update
to anon, authenticated
using (share_enabled = true and share_token is not null)
with check (share_enabled = true and share_token is not null);

grant select on public.proposals to anon;
grant update (status, view_count, last_viewed_at, approved_at, approved_by_name, approved_by_email)
on public.proposals to anon;

notify pgrst, 'reload schema';
