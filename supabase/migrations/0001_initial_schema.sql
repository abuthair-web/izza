-- IZZA ECOMMERCE: Initial Schema, RLS Policies, Triggers & Atomic Checkout RPCs

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile without changing role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 2. Saved Customer Addresses
-- ---------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text default 'Home',
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'IN',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user_id on public.addresses (user_id);

alter table public.addresses enable row level security;

create policy "Users can manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- ---------------------------------------------------------------------------
-- 3. Store Settings (singleton configuration)
-- ---------------------------------------------------------------------------
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'IZZA',
  tagline text not null default 'Love Yourself, Everyday.',
  support_email text not null default 'care@izza.shop',
  support_phone text not null default '08220847455',
  store_address text not null default 'Shuttari Complex, Junction Main Rd, Near Sona College, Salem, Tamil Nadu 636005',
  instagram_url text not null default 'https://www.instagram.com/izzasalemwomenswear?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==',
  gstin text,
  flat_shipping_paise integer not null default 0 check (flat_shipping_paise >= 0),
  free_shipping_threshold_paise integer not null default 0 check (free_shipping_threshold_paise >= 0),
  return_window_days integer not null default 7 check (return_window_days >= 0),
  announcement_text text not null default 'Love Yourself, Everyday. • Salem Flagship • GST-Inclusive Pricing & Razorpay Checkout',
  razorpay_enabled boolean not null default true,
  hero_image_url text not null default '/images/hero-editorial.svg',
  hero_eyebrow text not null default 'Salem Flagship • Love Yourself, Everyday.',
  hero_title text not null default 'Effortless Kurtis, Western Wear & Tailored Bottoms.',
  hero_subtitle text not null default 'Shop side-cut & umbrella-cut kurtis, 2-piece & 3-piece sets, unstitched chudidhar materials, western tops, co-ords, maxi dresses, palazzos, patiyala, leggings & jeans.',
  showcase_cards jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

create policy "Public can view store settings"
  on public.store_settings for select
  using (true);

create policy "Admins can update store settings"
  on public.store_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Categories, Products, Product Images & Variants
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories (slug);
create index if not exists idx_categories_active_sort on public.categories (is_active, sort_order);

alter table public.categories enable row level security;

create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  subcategory text,
  title text not null,
  slug text not null unique,
  subtitle text,
  description text not null,
  fabric_care text,
  fit_notes text,
  base_price_paise integer not null check (base_price_paise >= 0),
  compare_at_price_paise integer check (compare_at_price_paise is null or compare_at_price_paise >= 0),
  gst_rate numeric(4, 2) not null default 12.00 check (gst_rate >= 0 and gst_rate <= 28),
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_active boolean not null default true,
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category_id, is_active);
create index if not exists idx_products_featured on public.products (is_featured, is_active);

alter table public.products enable row level security;

create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  color_name text,
  url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images (product_id, sort_order);

alter table public.product_images enable row level security;

create policy "Public can read images of active products"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_active = true or public.is_admin())
    )
  );

create policy "Admins can manage product images"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  size text not null,
  color_name text not null,
  color_hex text not null default '#1A1715',
  price_paise integer check (price_paise is null or price_paise >= 0),
  stock_count integer not null default 0 check (stock_count >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, size, color_name)
);

create index if not exists idx_variants_product on public.product_variants (product_id, is_active);
create index if not exists idx_variants_stock on public.product_variants (stock_count);

alter table public.product_variants enable row level security;

create policy "Public can read active variants"
  on public.product_variants for select
  using (
    is_active = true
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
    or public.is_admin()
  );

create policy "Admins can manage variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. Coupons
-- ---------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('PERCENT', 'FLAT')),
  value integer not null check (value > 0),
  min_order_paise integer not null default 0 check (min_order_paise >= 0),
  max_discount_paise integer check (max_discount_paise is null or max_discount_paise > 0),
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

create policy "Admins can manage coupons"
  on public.coupons for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 6. Server-Controlled Carts & Cart Items
-- ---------------------------------------------------------------------------
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  guest_token text unique,
  coupon_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_carts_user on public.carts (user_id);
create index if not exists idx_carts_guest on public.carts (guest_token);

alter table public.carts enable row level security;

create policy "Users and admins can access own carts"
  on public.carts for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

create index if not exists idx_cart_items_cart on public.cart_items (cart_id);

alter table public.cart_items enable row level security;

create policy "Users and admins can manage own cart items"
  on public.cart_items for all
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and (c.user_id = auth.uid() or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------------
-- 7. Orders, Order Items & Razorpay Payments
-- ---------------------------------------------------------------------------
create sequence if not exists public.order_number_seq start with 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  access_token uuid not null default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  cart_id uuid references public.carts (id) on delete set null,
  guest_email text not null,
  guest_phone text not null,
  shipping_address jsonb not null,
  subtotal_paise integer not null check (subtotal_paise >= 0),
  discount_paise integer not null default 0 check (discount_paise >= 0),
  shipping_paise integer not null default 0 check (shipping_paise >= 0),
  included_tax_paise integer not null default 0 check (included_tax_paise >= 0),
  total_paise integer not null check (total_paise >= 0),
  coupon_code text,
  payment_method text not null default 'RAZORPAY' check (payment_method in ('RAZORPAY')),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED')),
  fulfillment_status text not null default 'NEW' check (fulfillment_status in ('NEW', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  courier_name text,
  tracking_number text,
  tracking_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id, created_at desc);
create index if not exists idx_orders_number on public.orders (order_number);
create index if not exists idx_orders_status on public.orders (payment_status, fulfillment_status, created_at desc);

alter table public.orders enable row level security;

create policy "Users can view own orders and admins view all"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  title_snapshot text not null,
  size_snapshot text not null,
  color_snapshot text not null,
  sku_snapshot text not null,
  image_snapshot text,
  unit_price_paise integer not null check (unit_price_paise >= 0),
  gst_rate_snapshot numeric(4, 2) not null default 12.00,
  quantity integer not null check (quantity > 0),
  line_total_paise integer not null check (line_total_paise >= 0)
);

create index if not exists idx_order_items_order on public.order_items (order_id);

alter table public.order_items enable row level security;

create policy "Users can view own order items and admins view all"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  method text,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR',
  status text not null default 'CREATED' check (status in ('CREATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED')),
  webhook_event_id text unique,
  refund_id text,
  refund_amount_paise integer not null default 0 check (refund_amount_paise >= 0),
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments (order_id);

alter table public.payments enable row level security;

create policy "Users can view own payments and admins view all"
  on public.payments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------------
-- 8. Atomic Order Finalization & Failure RPCs
-- ---------------------------------------------------------------------------
create or replace function public.next_order_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'IZZA-' || lpad(nextval('public.order_number_seq')::text, 5, '0');
$$;

create or replace function public.finalize_paid_order(
  p_razorpay_order_id text,
  p_razorpay_payment_id text,
  p_razorpay_signature text default null,
  p_method text default null,
  p_webhook_event_id text default null,
  p_raw_payload jsonb default null
)
returns table (
  order_id uuid,
  order_number text,
  access_token uuid,
  already_paid boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  select o.*
  into v_order
  from public.payments p
  join public.orders o on o.id = p.order_id
  where p.razorpay_order_id = p_razorpay_order_id
  for update;

  if not found then
    raise exception 'PAYMENT_ORDER_NOT_FOUND';
  end if;

  if v_order.payment_status = 'PAID' then
    return query select v_order.id, v_order.order_number, v_order.access_token, true;
    return;
  end if;

  for v_item in
    select oi.variant_id, oi.quantity
    from public.order_items oi
    where oi.order_id = v_order.id
  loop
    if v_item.variant_id is not null then
      update public.product_variants
      set stock_count = stock_count - v_item.quantity,
          updated_at = now()
      where id = v_item.variant_id
        and stock_count >= v_item.quantity;

      if not found then
        raise exception 'INSUFFICIENT_STOCK_ON_CAPTURE';
      end if;
    end if;
  end loop;

  if v_order.coupon_code is not null then
    update public.coupons
    set used_count = used_count + 1
    where code = upper(v_order.coupon_code)
      and (usage_limit is null or used_count < usage_limit);
  end if;

  update public.payments
  set razorpay_payment_id = coalesce(p_razorpay_payment_id, razorpay_payment_id),
      razorpay_signature = coalesce(p_razorpay_signature, razorpay_signature),
      method = coalesce(p_method, method),
      webhook_event_id = coalesce(p_webhook_event_id, webhook_event_id),
      raw_payload = coalesce(p_raw_payload, raw_payload),
      status = 'CAPTURED',
      updated_at = now()
  where razorpay_order_id = p_razorpay_order_id;

  update public.orders
  set payment_status = 'PAID',
      fulfillment_status = case when fulfillment_status = 'NEW' then 'CONFIRMED' else fulfillment_status end,
      updated_at = now()
  where id = v_order.id;

  if v_order.cart_id is not null then
    delete from public.cart_items where cart_id = v_order.cart_id;
    update public.carts set coupon_code = null, updated_at = now() where id = v_order.cart_id;
  end if;

  return query select v_order.id, v_order.order_number, v_order.access_token, false;
end;
$$;

-- ---------------------------------------------------------------------------
-- 9. Explicit Schema & Table Grants (Supabase anon / authenticated / service_role)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.store_settings,
  public.categories,
  public.products,
  public.product_images,
  public.product_variants
to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select on public.orders, public.order_items, public.payments to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
