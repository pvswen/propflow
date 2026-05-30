-- PropFlow schema gratuito para Supabase.
-- Rode este arquivo no SQL Editor do Supabase.

create extension if not exists pgcrypto;

create table if not exists public.company_profiles (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade unique,
    company_name text default '',
    contact_name text default '',
    signature text default '',
    default_differentials text default '',
    default_terms text default '',
    brand_primary text default '#3B4254',
    brand_accent text default '#2D7DD2',
    created_at timestamptz default timezone('utc'::text, now()) not null,
    updated_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.proposals (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    status text not null default 'draft'
        check (status in ('draft', 'sent', 'viewed', 'approved', 'rejected')),
    template_niche text not null default 'general',
    tone text not null default 'consultivo',
    nome_empresa text not null,
    nome_cliente text not null,
    servico text not null,
    valor text not null,
    prazo text not null,
    diferenciais text default '',
    problema text not null,
    conteudo text not null,
    share_token text unique,
    share_enabled boolean not null default false,
    view_count integer not null default 0,
    last_viewed_at timestamptz,
    approved_at timestamptz,
    approved_by_name text,
    approved_by_email text,
    created_at timestamptz default timezone('utc'::text, now()) not null,
    updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- Migração segura para bancos criados com o MVP antigo.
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

create or replace function public.update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

drop trigger if exists update_proposals_updated_at on public.proposals;
create trigger update_proposals_updated_at
    before update on public.proposals
    for each row
    execute function public.update_updated_at_column();

drop trigger if exists update_company_profiles_updated_at on public.company_profiles;
create trigger update_company_profiles_updated_at
    before update on public.company_profiles
    for each row
    execute function public.update_updated_at_column();

alter table public.proposals enable row level security;
alter table public.company_profiles enable row level security;

drop policy if exists "Usuários podem ver suas próprias propostas" on public.proposals;
create policy "Usuários podem ver suas próprias propostas"
on public.proposals
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Usuários podem criar suas próprias propostas" on public.proposals;
create policy "Usuários podem criar suas próprias propostas"
on public.proposals
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Usuários podem atualizar suas próprias propostas" on public.proposals;
create policy "Usuários podem atualizar suas próprias propostas"
on public.proposals
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Usuários podem excluir suas próprias propostas" on public.proposals;
create policy "Usuários podem excluir suas próprias propostas"
on public.proposals
for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Propostas compartilhadas são públicas" on public.proposals;
create policy "Propostas compartilhadas são públicas"
on public.proposals
for select
to anon, authenticated
using (share_enabled = true and share_token is not null);

drop policy if exists "Visitantes podem registrar visualização e aceite" on public.proposals;
create policy "Visitantes podem registrar visualização e aceite"
on public.proposals
for update
to anon, authenticated
using (share_enabled = true and share_token is not null)
with check (share_enabled = true and share_token is not null);

drop policy if exists "Usuários podem ver seu perfil" on public.company_profiles;
create policy "Usuários podem ver seu perfil"
on public.company_profiles
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Usuários podem criar seu perfil" on public.company_profiles;
create policy "Usuários podem criar seu perfil"
on public.company_profiles
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Usuários podem atualizar seu perfil" on public.company_profiles;
create policy "Usuários podem atualizar seu perfil"
on public.company_profiles
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select on public.proposals to anon;
grant update (status, view_count, last_viewed_at, approved_at, approved_by_name, approved_by_email) on public.proposals to anon;
