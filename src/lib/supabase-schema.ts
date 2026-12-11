export const TARGET_SUPABASE_PROJECT_REF = "sgzemltbnermlbuqsapr";
export const TARGET_SUPABASE_DASHBOARD_URL =
  "https://supabase.com/dashboard/project/sgzemltbnermlbuqsapr";
export const TARGET_SUPABASE_API_URL =
  "https://sgzemltbnermlbuqsapr.supabase.co";

export type SupabaseTableId =
  | "bb_users"
  | "bb_products"
  | "bb_orders"
  | "bb_offers"
  | "bb_requests"
  | "bb_store_settings"
  | "bb_vessels"
  | "bb_catch_demands"
  | "bb_hauls"
  | "bb_harbor_lots"
  | "bb_dispatch_boxes"
  | "bb_line_haul_trips"
  | "bb_last_mile_deliveries"
  | "bb_fisherman_payouts"
  | "bb_ops_rules_logs";

export const SUPABASE_TABLES_META: {
  id: SupabaseTableId;
  label: string;
  portal: string;
  description: string;
}[] = [
  {
    id: "bb_users",
    label: "Google Users",
    portal: "Storefront Auth",
    description: "Logged-in shoppers via Google OAuth (email, name, delivery area, last seen)",
  },
  {
    id: "bb_orders",
    label: "Customer Orders",
    portal: "Storefront & Logistics",
    description: "Checkout orders linked to customer email, items, delivery stage & slots",
  },
  {
    id: "bb_products",
    label: "Products & Overrides",
    portal: "Storefront & Admin",
    description: "Live catalog items, custom SKUs, dynamic pricing & stock availability",
  },
  {
    id: "bb_offers",
    label: "Coupons & Offers",
    portal: "Storefront & Admin",
    description: "Promotional coupons, flat discounts & enabled/disabled flags",
  },
  {
    id: "bb_requests",
    label: "Customer Requests",
    portal: "Ask Us & Support",
    description: "Product sourcing inquiries and admin message threads",
  },
  {
    id: "bb_store_settings",
    label: "Store & Theme Settings",
    portal: "Admin Events & UI",
    description: "Active festival theme, hero text, banner & delivery threshold",
  },
  {
    id: "bb_vessels",
    label: "Fishing Vessels",
    portal: "Fisherman Portal",
    description: "Registered boats, captains, jetty berths, GPS zones & UPI IDs",
  },
  {
    id: "bb_catch_demands",
    label: "Catch Demands",
    portal: "Fisherman & Ops Command",
    description: "Daily seafood target quotas, pre-orders & agreed shore rates",
  },
  {
    id: "bb_hauls",
    label: "Sea Hauls",
    portal: "Fisherman Mobile App",
    description: "At-sea & synced catch weight logs, hold temperatures & shore arrivals",
  },
  {
    id: "bb_harbor_lots",
    label: "Harbor QC Lots",
    portal: "Shore / Harbor Hub",
    description: "Dock weights, Grade A+/A/Reject QC, cold-chain readings & cutting yield",
  },
  {
    id: "bb_dispatch_boxes",
    label: "Labeled Dispatch Boxes",
    portal: "Harbor -> Logistics",
    description: "Thermal QR crates packed for shore-to-city line-haul transport",
  },
  {
    id: "bb_line_haul_trips",
    label: "Cold-Truck Line Haul",
    portal: "Logistics & Fleet",
    description: "Reefer trucks, cabin temperature logs & shore-to-Chennai trip state",
  },
  {
    id: "bb_last_mile_deliveries",
    label: "Last-Mile Deliveries",
    portal: "Logistics Rider App",
    description: "Doorstep delivery runs, insulated bag temps, OTPs & POD status",
  },
  {
    id: "bb_fisherman_payouts",
    label: "Fisherman Payouts",
    portal: "Ops Finance Command",
    description: "QC accepted weights, fuel/ice advance deductions & UTR settlements",
  },
  {
    id: "bb_ops_rules_logs",
    label: "Ops Rules & Logs",
    portal: "Admin & Ops Command",
    description: "Batch cutoff rules, dynamic price changes & catch shortfall resolutions",
  },
];

export const SUPABASE_SETUP_SQL = `-- Run inside Supabase SQL Editor for project: ${TARGET_SUPABASE_PROJECT_REF}
-- Creates all Best Buys Storefront + Cold-Chain Ops tables with public/authenticated read/write for demo sync.

create table if not exists public.bb_users (
  id text primary key,
  email text not null,
  full_name text default '',
  avatar_url text default '',
  provider text default 'google',
  delivery_location text default 'Chennai',
  last_seen_at timestamptz default now()
);

create table if not exists public.bb_products (
  id bigint primary key,
  name text not null,
  tamil text default '',
  category text not null,
  sub_cat text default '',
  base_price numeric not null,
  unit text default '',
  stock_status text default 'available',
  badge text default '',
  is_hidden boolean default false,
  is_custom boolean default false,
  payload jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.bb_orders (
  id text primary key,
  user_email text default 'guest@thebestbuys.org',
  summary text not null,
  slot text default '',
  payment_method text default '',
  total numeric not null,
  advance_required boolean default false,
  stage integer default 0,
  delivery_area text default '',
  line_items jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.bb_offers (
  id text primary key,
  category text not null,
  big text not null,
  title text not null,
  description text default '',
  code text default '',
  discount_flat numeric default 0,
  min_order numeric default 0,
  enabled boolean default true
);

create table if not exists public.bb_requests (
  id text primary key,
  user_email text default 'guest@thebestbuys.org',
  text text not null,
  category text default 'other',
  urgency text default 'normal',
  status text default 'Received',
  msgs jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.bb_store_settings (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.bb_vessels (
  id text primary key,
  name text not null,
  reg_no text default '',
  captain text not null,
  harbor text default '',
  status text default 'at-sea',
  payload jsonb default '{}'::jsonb
);

create table if not exists public.bb_catch_demands (
  id text primary key,
  product_id bigint not null,
  species_name text not null,
  target_kg numeric not null,
  pre_orders integer default 0,
  shore_rate_per_kg numeric not null,
  payload jsonb default '{}'::jsonb
);

create table if not exists public.bb_hauls (
  id text primary key,
  vessel_id text not null,
  vessel_name text not null,
  product_id bigint not null,
  species_name text not null,
  logged_kg numeric not null,
  hold_temp_c numeric not null,
  status text not null,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.bb_harbor_lots (
  id text primary key,
  lot_code text not null,
  haul_id text not null,
  species_name text not null,
  received_kg numeric not null,
  quality_grade text not null,
  cold_chain_temp_c numeric not null,
  stage text not null,
  payload jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.bb_dispatch_boxes (
  id text primary key,
  box_code text not null,
  lot_code text not null,
  species_name text not null,
  net_weight_kg numeric not null,
  grade text not null,
  status text not null,
  payload jsonb default '{}'::jsonb
);

create table if not exists public.bb_line_haul_trips (
  id text primary key,
  trip_code text not null,
  truck_number text not null,
  driver_name text not null,
  cabin_temp_c numeric not null,
  stage text not null,
  payload jsonb default '{}'::jsonb
);

create table if not exists public.bb_last_mile_deliveries (
  id text primary key,
  linked_store_order_id text default '',
  customer_name text not null,
  area text not null,
  bag_temp_c numeric not null,
  amount_inr numeric not null,
  stage text not null,
  payload jsonb default '{}'::jsonb
);

create table if not exists public.bb_fisherman_payouts (
  id text primary key,
  vessel_id text not null,
  captain_name text not null,
  accepted_kg numeric not null,
  net_payable numeric not null,
  status text not null,
  utr_ref text default '',
  payload jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.bb_ops_rules_logs (
  id text primary key,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- Enable RLS & allow storefront/ops client sync for demo & production portal operations
alter table public.bb_users enable row level security;
alter table public.bb_products enable row level security;
alter table public.bb_orders enable row level security;
alter table public.bb_offers enable row level security;
alter table public.bb_requests enable row level security;
alter table public.bb_store_settings enable row level security;
alter table public.bb_vessels enable row level security;
alter table public.bb_catch_demands enable row level security;
alter table public.bb_hauls enable row level security;
alter table public.bb_harbor_lots enable row level security;
alter table public.bb_dispatch_boxes enable row level security;
alter table public.bb_line_haul_trips enable row level security;
alter table public.bb_last_mile_deliveries enable row level security;
alter table public.bb_fisherman_payouts enable row level security;
alter table public.bb_ops_rules_logs enable row level security;

do $$
declare tbl text;
begin
  foreach tbl in array array[
    'bb_users','bb_products','bb_orders','bb_offers','bb_requests',
    'bb_store_settings','bb_vessels','bb_catch_demands','bb_hauls',
    'bb_harbor_lots','bb_dispatch_boxes','bb_line_haul_trips',
    'bb_last_mile_deliveries','bb_fisherman_payouts','bb_ops_rules_logs'
  ]
  loop
    execute format('drop policy if exists "bb_public_all_%I" on public.%I', tbl, tbl);
    execute format('create policy "bb_public_all_%I" on public.%I for all using (true) with check (true)', tbl, tbl);
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;
`;
