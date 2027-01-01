-- =====================================================================
-- ZWROTY v2 — Aktualizacja bazy Supabase (Foldery, Kolejność, Udostępnianie)
-- Wklej w Supabase -> SQL Editor -> Run (bezpieczne, nie kasuje istniejących danych!)
-- =====================================================================

-- 1. Tabela folderów / kafelków w projekcie (np. sklepy, rekwizytornie, postacie)
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  name text not null,
  color text,
  icon text default '📁',
  image_url text,
  sort_order int default 0,
  notes text,
  created_at timestamptz default now()
);

-- 2. Dodanie kolumn folder_id i sort_order do istniejącej tabeli items
alter table public.items
  add column if not exists folder_id uuid references public.folders(id) on delete set null;

alter table public.items
  add column if not exists sort_order int default 0;

-- 3. Tabela udostępnień (wysyłanie rzeczy, folderów i całych projektów ze zdjęciami przez QR / link)
create table if not exists public.shares (
  id text primary key,
  title text not null,
  share_type text not null default 'items',
  payload jsonb not null,
  created_at timestamptz default now()
);

-- Indeksy
create index if not exists idx_folders_project on public.folders(project_id);
create index if not exists idx_folders_sort on public.folders(project_id, sort_order);
create index if not exists idx_items_folder on public.items(folder_id);
create index if not exists idx_items_sort on public.items(project_id, sort_order);

-- Uprawnienia i polityki RLS
grant all on table public.folders, public.shares to anon, authenticated;

alter table public.folders enable row level security;
alter table public.shares enable row level security;

drop policy if exists "mvp_all_folders" on public.folders;
create policy "mvp_all_folders" on public.folders for all to anon, authenticated using (true) with check (true);

drop policy if exists "mvp_all_shares" on public.shares;
create policy "mvp_all_shares" on public.shares for all to anon, authenticated using (true) with check (true);
