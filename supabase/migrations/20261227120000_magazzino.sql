-- Magazzino e listino prodotti del salone.
-- Idea presa da BoviliusMeidi/inventory-management (MIT): prodotti con soglia di riordino.
-- Schema riscritto per il salone: prodotti da vendere e da usare in salone, movimenti,
-- consumo per servizio scalato quando un appuntamento è completato. Solo staff (RLS).

create type public.product_kind as enum ('vendita', 'salone');
create type public.stock_movement_kind as enum ('carico', 'vendita', 'consumo', 'rettifica');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null default '',
  category text not null default 'altro',
  kind public.product_kind not null default 'salone',
  -- unità di giacenza: pezzi, millilitri o grammi
  unit text not null default 'pz' check (unit in ('pz', 'ml', 'g')),
  stock numeric(12, 2) not null default 0,
  reorder_level numeric(12, 2) not null default 0 check (reorder_level >= 0),
  cost_cents integer not null default 0 check (cost_cents >= 0),
  price_cents integer check (price_cents is null or price_cents >= 0),
  supplier text not null default '',
  barcode text,
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index products_barcode_key on public.products (barcode) where barcode is not null;
create index products_active_idx on public.products (is_active, kind, name);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  kind public.stock_movement_kind not null,
  -- variazione con segno: + entra in magazzino, - esce
  quantity numeric(12, 2) not null check (quantity <> 0),
  note text not null default '',
  appointment_id uuid references public.appointments (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index stock_movements_created_idx on public.stock_movements (created_at desc);

-- Quanto prodotto consuma un servizio (es. Colore radice: 60 g di colore).
create table public.service_products (
  service_id uuid not null references public.services (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity numeric(12, 2) not null check (quantity > 0),
  primary key (service_id, product_id)
);

-- La giacenza si aggiorna da sola a ogni movimento.
create or replace function public.apply_stock_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products set stock = stock + new.quantity where id = new.product_id;
  return new;
end;
$$;

create trigger stock_movements_apply
  after insert on public.stock_movements
  for each row execute function public.apply_stock_movement();

-- Appuntamento completato: scala i prodotti usati dal servizio (una sola volta).
create or replace function public.consume_service_products()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'completato' and old.status is distinct from 'completato'
     and not exists (
       select 1 from public.stock_movements
       where appointment_id = new.id and kind = 'consumo'
     ) then
    insert into public.stock_movements (product_id, kind, quantity, note, appointment_id)
    select sp.product_id, 'consumo', -sp.quantity, new.service_name, new.id
    from public.service_products sp
    where sp.service_id = new.service_id;
  end if;
  return new;
end;
$$;

create trigger appointments_consume_products
  after update of status on public.appointments
  for each row execute function public.consume_service_products();

alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
alter table public.service_products enable row level security;

create policy "products_staff_all" on public.products
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "stock_movements_staff_read" on public.stock_movements
  for select to authenticated using (public.is_staff());
create policy "stock_movements_staff_insert" on public.stock_movements
  for insert to authenticated with check (public.is_staff());
create policy "service_products_staff_all" on public.service_products
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
