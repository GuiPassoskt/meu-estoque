-- Schema das tabelas de negócio do Quasar Estoque Supabase.
-- Não inclui dados nem objetos internos gerenciados pelo Supabase.

create schema if not exists extensions;
create extension if not exists "uuid-ossp" with schema extensions;

create table if not exists public.category (
  id uuid primary key default extensions.uuid_generate_v4(),
  name character varying,
  description text,
  created_at timestamp with time zone default now(),
  user_id uuid references auth.users (id)
);

create table if not exists public.config (
  name character varying,
  phone character varying,
  "primary" character varying,
  secondary character varying,
  paralax_url character varying,
  created_at timestamp with time zone default now(),
  id uuid primary key default extensions.uuid_generate_v4(),
  user_id uuid references auth.users (id)
);

create table if not exists public.product (
  id uuid primary key default extensions.uuid_generate_v4(),
  name character varying,
  description text,
  amount numeric,
  price numeric,
  category_id uuid references public.category (id),
  img_url character varying,
  created_at timestamp with time zone default now(),
  user_id uuid references auth.users (id)
);

create index if not exists category_user_id_idx on public.category (user_id);
create index if not exists config_user_id_idx on public.config (user_id);
create index if not exists product_user_id_idx on public.product (user_id);
create index if not exists product_category_id_idx on public.product (category_id);

alter table public.category enable row level security;
alter table public.config enable row level security;
alter table public.product enable row level security;

-- A vitrine é pública; gravações e alterações ficam restritas ao usuário proprietário.
drop policy if exists "Public can read storefront categories" on public.category;
create policy "Public can read storefront categories"
  on public.category
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners can insert categories" on public.category;
create policy "Owners can insert categories"
  on public.category
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can update categories" on public.category;
create policy "Owners can update categories"
  on public.category
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can delete categories" on public.category;
create policy "Owners can delete categories"
  on public.category
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Public can read storefront configuration" on public.config;
create policy "Public can read storefront configuration"
  on public.config
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners can insert storefront configuration" on public.config;
create policy "Owners can insert storefront configuration"
  on public.config
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can update storefront configuration" on public.config;
create policy "Owners can update storefront configuration"
  on public.config
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can delete storefront configuration" on public.config;
create policy "Owners can delete storefront configuration"
  on public.config
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Public can read storefront products" on public.product;
create policy "Public can read storefront products"
  on public.product
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners can insert products" on public.product;
create policy "Owners can insert products"
  on public.product
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can update products" on public.product;
create policy "Owners can update products"
  on public.product
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can delete products" on public.product;
create policy "Owners can delete products"
  on public.product
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant usage on schema public to anon, authenticated;
grant select on public.category, public.config, public.product to anon, authenticated;
grant insert, update, delete on public.category, public.config, public.product to authenticated;
grant all on public.category, public.config, public.product to service_role;
