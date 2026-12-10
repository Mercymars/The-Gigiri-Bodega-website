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
  category text not null check (category in ('spirits','wine','beer','mixers','non-alcoholic','gifts')),
  size text not null default '',
  price integer not null check (price >= 0), -- KES, whole shillings
  image_url text,
  badge text not null default '',
  stock_qty integer not null default 0 check (stock_qty >= 0),
  collect boolean not null default true,     -- available for Click & Collect today
  featured boolean not null default false,   -- show on Home page
  active boolean not null default true,      -- untick to hide from the shop
  sort integer not null default 100,
  created_at timestamptz not null default now()
);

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
  subtotal integer not null,
  delivery_fee integer not null default 0,
  total integer not null,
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
  unit_price integer not null,
  qty integer not null check (qty > 0),
  line_total integer not null
);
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

-- ---------- 7. Starter products (edit later in the staff dashboard) ----------
insert into public.products (id, name, type, category, size, price, image_url, badge, stock_qty, collect, featured, sort) values
 ('don-julio-reposado','Don Julio Reposado','Tequila','spirits','750 ml',9800,'assets/images/products/don-julio-reposado.jpg','Bestseller',12,true,true,1),
 ('hendricks-gin','Hendrick''s Gin','Gin','spirits','700 ml',6900,'assets/images/products/hendricks-gin.jpg','',12,true,true,2),
 ('haig-dimple-15','Haig Dimple 15 Year Old','Blended Scotch','spirits','700 ml',7400,'assets/images/products/haig-dimple-15.jpg','New',8,false,false,3),
 ('louis-jadot-chardonnay','Louis Jadot Bourgogne Chardonnay','White Wine','wine','750 ml',5400,'assets/images/products/louis-jadot-chardonnay.jpg','',10,true,false,4),
 ('johnnie-walker-black','Johnnie Walker Black Label','Blended Scotch','spirits','1 L',6500,'assets/images/products/johnnie-walker-black.jpg','',15,true,true,5),
 ('corte-alle-mura-chianti','Corte alle Mura Chianti','Red Wine','wine','750 ml',7500,'assets/images/products/corte-alle-mura-chianti.jpg','Gift idea',6,true,false,6),
 ('bordeaux-claret','Bordeaux Claret','Red Wine','wine','750 ml',2900,'assets/images/products/bordeaux-claret.jpg','',10,true,false,7),
 ('aperol','Aperol','Aperitif','spirits','1 L',3600,'assets/images/products/aperol.jpg','',10,true,true,8),
 ('amber-lager','Amber Lager','Beer','beer','500 ml',450,'assets/images/products/amber-lager.jpg','Low stock',4,true,false,9),
 ('stockholms-branneri-gin','Stockholms Bränneri Dry Gin','Gin','spirits','500 ml',4200,'assets/images/products/stockholms-branneri-gin.jpg','',6,true,false,10),
 ('cloudy-bay-sauvignon','Cloudy Bay Sauvignon Blanc','White Wine','wine','750 ml',5400,'assets/images/products/cloudy-bay-sauvignon.jpg','',8,true,true,11),
 ('gift-box','Bodega Gift Box','Gift','gifts','1 box',3500,'assets/images/products/gift-box.jpg','Gift idea',5,true,false,12)
on conflict (id) do nothing;
