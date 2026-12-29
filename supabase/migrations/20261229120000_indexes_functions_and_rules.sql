-- Índices, funções e regras de acesso das tabelas de negócio do Quasar Estoque Supabase.
-- Padrão baseado em quasar-restaurante-supabase: objetos idempotentes, funções
-- SECURITY DEFINER com search_path fixo, revoke/from public e políticas RLS
-- nomeadas com drop/create.

-- ---------------------------------------------------------------------------
-- 1. Índices
-- ---------------------------------------------------------------------------

-- Cada proprietário mantém uma única configuração da vitrine.
create unique index if not exists config_user_id_uidx
  on public.config (user_id);

-- Consultas da vitrine: user_id + filtro opcional por categoria (UseApi.listPublic).
create index if not exists product_user_id_category_id_idx
  on public.product (user_id, category_id, created_at desc);

-- Listagem do painel ordenada pelos itens mais recentes.
create index if not exists product_user_id_created_at_idx
  on public.product (user_id, created_at desc);
create index if not exists category_user_id_created_at_idx
  on public.category (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 2. Funções e trigger
-- ---------------------------------------------------------------------------

-- Helper de propriedade usado pelas políticas RLS (equivalente a is_restaurant_owner).
create or replace function public.is_store_owner(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select auth.uid() = p_user_id;
$$;

revoke all on function public.is_store_owner(uuid) from public, anon;
grant execute on function public.is_store_owner(uuid) to authenticated;

-- Provisiona a configuração inicial da loja no cadastro de cada usuário
-- (equivalente a create_restaurant_for_new_user).
create or replace function public.create_config_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text;
  v_phone text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    'Minha loja'
  );
  v_phone := nullif(
    regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '\D', '', 'g'),
    ''
  );

  insert into public.config (user_id, name, phone)
  values (new.id, v_name, v_phone)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- O trigger é executado com os privilégios de security definer, sem exigir
-- permissão de EXECUTE para anon/authenticated.
revoke all on function public.create_config_for_new_user() from public, anon, authenticated;

drop trigger if exists create_config_after_signup on auth.users;
create trigger create_config_after_signup
  after insert on auth.users
  for each row execute function public.create_config_for_new_user();

-- Retorna a configuração da loja do usuário autenticado (equivalente a get_my_restaurant).
create or replace function public.get_my_config()
returns table (
  id uuid,
  name character varying,
  phone character varying,
  "primary" character varying,
  secondary character varying,
  paralax_url character varying,
  created_at timestamp with time zone,
  user_id uuid
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select c.id, c.name, c.phone, c."primary", c.secondary, c.paralax_url, c.created_at, c.user_id
  from public.config c
  where c.user_id = auth.uid()
  limit 1;
$$;

revoke all on function public.get_my_config() from public, anon;
grant execute on function public.get_my_config() to authenticated;

-- RPCs públicas de leitura da vitrine: expõem apenas colunas do catálogo,
-- sem user_id, e permitem filtrar produtos por categoria.
create or replace function public.get_storefront_config(p_user_id uuid)
returns table (
  name character varying,
  phone character varying,
  "primary" character varying,
  secondary character varying,
  paralax_url character varying
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select c.name, c.phone, c."primary", c.secondary, c.paralax_url
  from public.config c
  where c.user_id = p_user_id
  limit 1;
$$;

create or replace function public.get_storefront_categories(p_user_id uuid)
returns table (
  id uuid,
  name character varying,
  description text,
  created_at timestamp with time zone
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select c.id, c.name, c.description, c.created_at
  from public.category c
  where c.user_id = p_user_id
  order by c.created_at, c.id;
$$;

create or replace function public.get_storefront_products(
  p_user_id uuid,
  p_category_id uuid default null
)
returns table (
  id uuid,
  name character varying,
  description text,
  amount numeric,
  price numeric,
  category_id uuid,
  img_url character varying,
  created_at timestamp with time zone
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id, p.name, p.description, p.amount, p.price, p.category_id, p.img_url, p.created_at
  from public.product p
  where p.user_id = p_user_id
    and (p_category_id is null or p.category_id = p_category_id)
  order by p.created_at, p.id;
$$;

revoke all on function public.get_storefront_config(uuid) from public;
revoke all on function public.get_storefront_categories(uuid) from public;
revoke all on function public.get_storefront_products(uuid, uuid) from public;
grant execute on function public.get_storefront_config(uuid) to anon, authenticated;
grant execute on function public.get_storefront_categories(uuid) to anon, authenticated;
grant execute on function public.get_storefront_products(uuid, uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Regras de acesso (RLS e grants)
-- ---------------------------------------------------------------------------

alter table public.category enable row level security;
alter table public.config enable row level security;
alter table public.product enable row level security;

-- A vitrine é pública; gravações e alterações ficam restritas ao proprietário.
drop policy if exists "Public can read storefront categories" on public.category;
create policy "Public reads storefront categories" on public.category
  for select to anon, authenticated using (true);

drop policy if exists "Public can read storefront configuration" on public.config;
create policy "Public reads storefront configuration" on public.config
  for select to anon, authenticated using (true);

drop policy if exists "Public can read storefront products" on public.product;
create policy "Public reads storefront products" on public.product
  for select to anon, authenticated using (true);

-- Substitui as três políticas separadas de insert/update/delete por uma única
-- política "for all", como em quasar-restaurante-supabase.
drop policy if exists "Owners can insert categories" on public.category;
drop policy if exists "Owners can update categories" on public.category;
drop policy if exists "Owners can delete categories" on public.category;
drop policy if exists "Store owners manage categories" on public.category;
create policy "Store owners manage categories" on public.category
  for all to authenticated
  using (public.is_store_owner(user_id))
  with check (public.is_store_owner(user_id));

drop policy if exists "Owners can insert storefront configuration" on public.config;
drop policy if exists "Owners can update storefront configuration" on public.config;
drop policy if exists "Owners can delete storefront configuration" on public.config;
drop policy if exists "Store owners manage storefront configuration" on public.config;
create policy "Store owners manage storefront configuration" on public.config
  for all to authenticated
  using (public.is_store_owner(user_id))
  with check (public.is_store_owner(user_id));

drop policy if exists "Owners can insert products" on public.product;
drop policy if exists "Owners can update products" on public.product;
drop policy if exists "Owners can delete products" on public.product;
drop policy if exists "Store owners manage products" on public.product;
create policy "Store owners manage products" on public.product
  for all to authenticated
  using (public.is_store_owner(user_id))
  with check (
    public.is_store_owner(user_id)
    and (
      category_id is null
      or exists (
        select 1
        from public.category c
        where c.id = product.category_id
          and c.user_id = product.user_id
      )
    )
  );

revoke all on public.category, public.config, public.product from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.category, public.config, public.product to anon, authenticated;
grant insert, update, delete on public.category, public.config, public.product to authenticated;
grant all on public.category, public.config, public.product to service_role;

-- ---------------------------------------------------------------------------
-- 4. Regras de Storage (buckets products e paralax)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('paralax', 'paralax', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read catalog images" on storage.objects;
drop policy if exists "Authenticated upload own catalog images" on storage.objects;

drop policy if exists "Public reads catalog images" on storage.objects;
create policy "Public reads catalog images" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('products', 'paralax'));

drop policy if exists "Owners upload own catalog images" on storage.objects;
create policy "Owners upload own catalog images" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('products', 'paralax')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Owners update own catalog images" on storage.objects;
create policy "Owners update own catalog images" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('products', 'paralax')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('products', 'paralax')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Owners delete own catalog images" on storage.objects;
create policy "Owners delete own catalog images" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('products', 'paralax')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
