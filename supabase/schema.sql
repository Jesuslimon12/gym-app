-- EXTENSIONS
create extension if not exists "uuid-ossp";

-- ENUMS
create type user_role as enum ('admin', 'operator', 'client');
create type membership_duration as enum ('1_day','1_week','1_month','3_months','6_months','1_year');
create type muscle_group as enum (
  'chest','back','shoulders','biceps','triceps','forearms',
  'abs','quadriceps','hamstrings','glutes','calves','full_body','cardio'
);

-- PROFILES
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        user_role not null default 'client',
  first_name  text not null,
  last_name   text not null,
  phone       text,
  birth_date  date,
  avatar_url  text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger profiles_updated_at before update on profiles
  for each row execute function update_updated_at();

-- MEMBERSHIP PLANS
create table membership_plans (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  duration_type membership_duration not null,
  duration_days integer not null,
  price         numeric(10,2) not null,
  description   text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger mp_updated_at before update on membership_plans
  for each row execute function update_updated_at();

-- MEMBERSHIP PAYMENTS
create table membership_payments (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references profiles(id) on delete restrict,
  plan_id     uuid not null references membership_plans(id) on delete restrict,
  operator_id uuid not null references profiles(id) on delete restrict,
  amount_paid numeric(10,2) not null,
  paid_at     timestamptz not null default now(),
  starts_at   date not null,
  expires_at  date not null,
  notes       text,
  created_at  timestamptz not null default now()
);

-- View: membresía activa por cliente
create view client_active_memberships as
select distinct on (client_id) client_id, id as payment_id, plan_id,
  starts_at, expires_at,
  (expires_at >= current_date) as is_active
from membership_payments
order by client_id, expires_at desc;

-- EXERCISES
create table exercises (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  muscle_group muscle_group not null,
  description  text,
  video_url    text,
  created_by   uuid references profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger ex_updated_at before update on exercises
  for each row execute function update_updated_at();

-- ROUTINES
create table routines (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  created_by  uuid not null references profiles(id) on delete restrict,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger rt_updated_at before update on routines
  for each row execute function update_updated_at();

-- ROUTINE_EXERCISES
create table routine_exercises (
  id          uuid primary key default uuid_generate_v4(),
  routine_id  uuid not null references routines(id) on delete cascade,
  exercise_id uuid not null references exercises(id) on delete restrict,
  sets        integer not null default 3,
  reps        integer not null default 10,
  rest_seconds integer not null default 60,
  sort_order  integer not null default 0,
  notes       text
);

-- CLIENT_ROUTINES
create table client_routines (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references profiles(id) on delete cascade,
  routine_id  uuid not null references routines(id) on delete restrict,
  assigned_by uuid not null references profiles(id) on delete restrict,
  assigned_at timestamptz not null default now(),
  is_active   boolean not null default true,
  notes       text
);

-- WORKOUT_LOGS
create table workout_logs (
  id                  uuid primary key default uuid_generate_v4(),
  client_id           uuid not null references profiles(id) on delete cascade,
  client_routine_id   uuid not null references client_routines(id) on delete cascade,
  routine_exercise_id uuid not null references routine_exercises(id) on delete cascade,
  logged_at           timestamptz not null default now(),
  notes               text
);

-- WORKOUT_SETS
create table workout_sets (
  id             uuid primary key default uuid_generate_v4(),
  workout_log_id uuid not null references workout_logs(id) on delete cascade,
  set_number     integer not null,
  reps_done      integer not null,
  weight_kg      numeric(6,2),
  logged_at      timestamptz not null default now()
);

-- PRODUCTS
create table products (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  price       numeric(10,2) not null,
  stock       integer not null default 0,
  image_url   text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger prod_updated_at before update on products
  for each row execute function update_updated_at();

-- PRODUCT_SALES
create table product_sales (
  id           uuid primary key default uuid_generate_v4(),
  client_id    uuid references profiles(id) on delete set null,
  operator_id  uuid not null references profiles(id) on delete restrict,
  total_amount numeric(10,2) not null,
  sold_at      timestamptz not null default now(),
  notes        text
);

-- PRODUCT_SALE_ITEMS
create table product_sale_items (
  id         uuid primary key default uuid_generate_v4(),
  sale_id    uuid not null references product_sales(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity   integer not null,
  unit_price numeric(10,2) not null,
  subtotal   numeric(10,2) generated always as (quantity * unit_price) stored
);

-- Trigger: descontar stock al vender
create or replace function decrement_stock()
returns trigger language plpgsql as $$
begin
  update products set stock = stock - new.quantity where id = new.product_id;
  if (select stock from products where id = new.product_id) < 0 then
    raise exception 'Stock insuficiente para producto %', new.product_id;
  end if;
  return new;
end; $$;
create trigger sale_items_stock after insert on product_sale_items
  for each row execute function decrement_stock();

-- Helper RLS
create or replace function get_my_role()
returns text language sql stable security definer as $$
  select role::text from profiles where id = auth.uid();
$$;

-- RLS enable
alter table profiles enable row level security;
alter table membership_plans enable row level security;
alter table membership_payments enable row level security;
alter table exercises enable row level security;
alter table routines enable row level security;
alter table routine_exercises enable row level security;
alter table client_routines enable row level security;
alter table workout_logs enable row level security;
alter table workout_sets enable row level security;
alter table products enable row level security;
alter table product_sales enable row level security;
alter table product_sale_items enable row level security;

-- profiles policies
create policy "admin all" on profiles for all using (get_my_role()='admin');
create policy "operator select clients" on profiles for select
  using (get_my_role()='operator' and (role='client' or id=auth.uid()));
create policy "operator insert client" on profiles for insert
  with check (get_my_role() in ('admin','operator') and role='client');
create policy "operator update client" on profiles for update
  using (get_my_role() in ('admin','operator') and role='client');
create policy "client own" on profiles for select using (id=auth.uid());
create policy "client update own" on profiles for update using (id=auth.uid());

-- membership_plans
create policy "all read active plans" on membership_plans for select
  using (auth.uid() is not null and is_active=true);
create policy "admin plans full" on membership_plans for all using (get_my_role()='admin');

-- membership_payments
create policy "admin/op see all payments" on membership_payments for select
  using (get_my_role() in ('admin','operator'));
create policy "client own payments" on membership_payments for select
  using (client_id=auth.uid());
create policy "admin/op insert payment" on membership_payments for insert
  with check (get_my_role() in ('admin','operator'));
create policy "admin delete payment" on membership_payments for delete
  using (get_my_role()='admin');

-- exercises
create policy "all read exercises" on exercises for select using (auth.uid() is not null);
create policy "admin exercises full" on exercises for all using (get_my_role()='admin');

-- routines
create policy "admin/op read routines" on routines for select
  using (get_my_role() in ('admin','operator'));
create policy "client reads assigned routines" on routines for select
  using (get_my_role()='client' and
    exists (select 1 from client_routines cr where cr.routine_id=id and cr.client_id=auth.uid()));
create policy "admin/op write routines" on routines for all
  using (get_my_role() in ('admin','operator'));

-- routine_exercises
create policy "admin/op read routine_ex" on routine_exercises for select
  using (get_my_role() in ('admin','operator'));
create policy "client reads assigned routine_ex" on routine_exercises for select
  using (get_my_role()='client' and
    exists (select 1 from client_routines cr where cr.routine_id=routine_id and cr.client_id=auth.uid()));
create policy "admin/op write routine_ex" on routine_exercises for all
  using (get_my_role() in ('admin','operator'));

-- client_routines
create policy "admin/op full client_routines" on client_routines for all
  using (get_my_role() in ('admin','operator'));
create policy "client reads own routines" on client_routines for select
  using (client_id=auth.uid());

-- workout_logs
create policy "client full own logs" on workout_logs for all using (client_id=auth.uid());
create policy "admin/op read logs" on workout_logs for select
  using (get_my_role() in ('admin','operator'));

-- workout_sets
create policy "client full own sets" on workout_sets for all
  using (exists (select 1 from workout_logs wl where wl.id=workout_log_id and wl.client_id=auth.uid()));
create policy "admin/op read sets" on workout_sets for select
  using (get_my_role() in ('admin','operator'));

-- products
create policy "all read active products" on products for select
  using (auth.uid() is not null and is_active=true);
create policy "admin products full" on products for all using (get_my_role()='admin');

-- product_sales
create policy "admin/op see all sales" on product_sales for select
  using (get_my_role() in ('admin','operator'));
create policy "client own sales" on product_sales for select using (client_id=auth.uid());
create policy "admin/op insert sale" on product_sales for insert
  with check (get_my_role() in ('admin','operator'));

-- product_sale_items
create policy "admin/op full sale_items" on product_sale_items for all
  using (get_my_role() in ('admin','operator'));
create policy "client reads own sale_items" on product_sale_items for select
  using (exists (select 1 from product_sales ps where ps.id=sale_id and ps.client_id=auth.uid()));
