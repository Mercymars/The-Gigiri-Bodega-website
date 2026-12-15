-- =========================================================
-- THE GIGIRI BODEGA — DATABASE SETUP
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
-- =========================================================

-- ---------- 1. Customer profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  address text,
  confirmed_adult boolean not null default false,
  is_staff boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists email text;  -- so staff can be found in the Table Editor

-- Is the logged-in person a Bodega staff member?
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_staff from public.profiles where id = auth.uid()), false);
$$;

-- Create a profile automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone, confirmed_adult)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    coalesce((new.raw_user_meta_data->>'confirmed_adult')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 2. Products ----------
create table if not exists public.products (
  id text primary key,                       -- e.g. 'hendricks-gin'
  name text not null,
  type text not null default '',             -- e.g. 'Gin', 'Red Wine'
  category text not null default '',         -- one or more, comma separated, e.g. 'Spirits, Spirits / Gin'
  size text not null default '',
  price numeric(12,2) not null check (price >= 0), -- KSh, e.g. 2155.17
  image_url text,
  badge text not null default '',
  stock_qty integer not null default 0 check (stock_qty >= 0),
  collect boolean not null default true,     -- available for Click & Collect today
  featured boolean not null default false,   -- show on Home page
  active boolean not null default true,      -- untick to hide from the shop
  sort integer not null default 100,
  sku text,                                  -- Odoo "Internal Reference" (optional)
  odoo_id text,                              -- Odoo external ID, used when re-importing (optional)
  created_at timestamptz not null default now()
);
-- Upgrades for databases created with the first version of this file
alter table public.products drop constraint if exists products_category_check;
alter table public.products alter column price type numeric(12,2) using price::numeric;
alter table public.products alter column category set default '';
alter table public.products add column if not exists sku text;
alter table public.products add column if not exists odoo_id text;
create unique index if not exists products_odoo_id_key on public.products(odoo_id);

-- ---------- 3. Orders ----------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default ('BOD-' || nextval('public.order_number_seq')),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  email text not null,
  phone text not null,
  fulfilment text not null check (fulfilment in ('delivery','collect')),
  address text,
  notes text,
  subtotal numeric(12,2) not null,
  vat numeric(12,2) not null default 0,     -- VAT added at checkout
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null,
  status text not null default 'pending_payment' check (status in
    ('pending_payment','paid','preparing','ready','out_for_delivery','completed','cancelled','payment_failed')),
  staff_note text,
  dpo_token text,
  dpo_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  name text not null,
  size text,
  unit_price numeric(12,2) not null,
  qty integer not null check (qty > 0),
  line_total numeric(12,2) not null
);
alter table public.orders alter column subtotal type numeric(12,2);
alter table public.orders alter column delivery_fee type numeric(12,2);
alter table public.orders alter column total type numeric(12,2);
alter table public.orders add column if not exists vat numeric(12,2) not null default 0;
alter table public.order_items alter column unit_price type numeric(12,2);
alter table public.order_items alter column line_total type numeric(12,2);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- Marks an order paid once (called only by the verify-payment server function)
-- and takes the items out of stock.
create or replace function public.mark_order_paid(p_order uuid, p_ref text)
returns boolean language plpgsql security definer set search_path = public as $$
declare changed int;
begin
  update public.orders
     set status = 'paid', paid_at = now(), dpo_ref = p_ref
   where id = p_order and status in ('pending_payment','payment_failed');
  get diagnostics changed = row_count;
  if changed = 0 then return false; end if;
  update public.products p
     set stock_qty = greatest(p.stock_qty - oi.qty, 0)
    from public.order_items oi
   where oi.order_id = p_order and oi.product_id = p.id;
  return true;
end; $$;
revoke execute on function public.mark_order_paid(uuid, text) from public, anon, authenticated;

-- ---------- 4. Security rules (Row Level Security) ----------
alter table public.profiles    enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Profiles: you see and edit your own; staff see everyone. Nobody can make themselves staff.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone, address) on public.profiles to authenticated;

-- Products: everyone sees active products; only staff change them.
drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select to anon, authenticated
  using (active or public.is_staff());
drop policy if exists "products staff insert" on public.products;
create policy "products staff insert" on public.products for insert to authenticated with check (public.is_staff());
drop policy if exists "products staff update" on public.products;
create policy "products staff update" on public.products for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "products staff delete" on public.products;
create policy "products staff delete" on public.products for delete to authenticated using (public.is_staff());

-- Orders: customers see their own; staff see all and can change the status.
-- New orders are only created by the create-order server function.
drop policy if exists "orders read" on public.orders;
create policy "orders read" on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
drop policy if exists "orders staff update" on public.orders;
create policy "orders staff update" on public.orders for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
revoke update on public.orders from authenticated, anon;
grant update (status, staff_note) on public.orders to authenticated;

drop policy if exists "order items read" on public.order_items;
create policy "order items read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())));

-- ---------- 5. Product photo storage ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "staff upload product images" on storage.objects;
create policy "staff upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_staff());
drop policy if exists "staff update product images" on storage.objects;
create policy "staff update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_staff());
drop policy if exists "staff delete product images" on storage.objects;
create policy "staff delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_staff());

-- ---------- 6. Live order updates on the staff dashboard ----------
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null; when undefined_object then null;
end $$;

-- ---------- 7. Starter products (replace them by importing your Odoo product list in the Staff dashboard) ----------
insert into public.products (id, name, category, price, image_url, stock_qty, featured, sort) values
 ('4th-street-1-litre','4TH STREET 1 LITRE','Wine',2155.17,'assets/images/products/4th-street-1-litre.jpg',20,true,1),
 ('hendricks-gin-750ml','Hendrick''s Gin - 750ml','Spirits, Spirits / Gin',9310.34,'assets/images/products/hendricks-gin-750ml.jpg',20,true,2),
 ('beefeater-london-dry-gin-750ml','Beefeater London Dry Gin - 750ml','Spirits, Spirits / Gin',3879.31,'assets/images/products/beefeater-london-dry-gin-750ml.jpg',20,true,3),
 ('4th-street-sweet-white-750ml','4th Street Sweet White Wine - 750ml','Wine',1896.55,'assets/images/products/4th-street-sweet-white-750ml.jpg',20,true,4),
 ('4th-street-sweet-red-750ml','4th Street Sweet Red - 750ml','Wine',2155.17,'assets/images/products/4th-street-sweet-red-750ml.jpg',20,true,5),
 ('manyatta-pineapple-mint-cider-330ml','Manyatta Pineapple & Mint Cider Can - 330ml','Beer & Ciders',344.83,'assets/images/products/manyatta-pineapple-mint-cider-330ml.jpg',48,false,6),
 ('smirnoff-pineapple-punch-330ml','Smirnoff Pineapple Punch - 330ml','Ready-to-Drink',344.83,'assets/images/products/smirnoff-pineapple-punch-330ml.jpg',48,false,7),
 ('smirnoff-guarana-330ml','Smirnoff Guarana - 330ml','Ready-to-Drink',344.83,'assets/images/products/smirnoff-guarana-330ml.jpg',48,false,8),
 ('tusker-malt-can-500ml','Tusker Malt Can - 500ml','Beer & Ciders',387.93,'assets/images/products/tusker-malt-can-500ml.jpg',48,false,9),
 ('poison-rouge-red-wine-750ml','Poison Rouge Red Wine - 750ml','Wine',9913.79,null,10,false,10),
 ('charlies-semi-sweet-red-750ml','Charlie''s Semi-Sweet Red Wine - 750ml','Wine',3965.52,null,10,false,11),
 ('charlies-medium-dry-wine-750ml','CHARLIE''S MEDIUM DRY WINE 750ML','Wine',2327.59,null,10,false,12),
 ('charlies-medium-dry-white-750ml','Charlie''s Medium Dry White Wine - 750ml','Wine',4137.93,null,10,false,13),
 ('don-julio-anejo-700ml','Don Julio Añejo Tequila - 700ml','Spirits, Spirits / Tequila',14224.14,null,5,false,14)
on conflict (id) do nothing;
