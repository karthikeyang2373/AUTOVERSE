-- AUTOVERSE starter database schema
-- Run this in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  vehicle_type text not null check (vehicle_type in ('car','bike')),
  brand text not null,
  model text not null,
  model_year integer,
  market_country text,
  currency_code text,
  price_amount numeric(14,2),
  price_type text, -- ex_showroom, on_road, msrp, indicative
  engine text,
  power text,
  specifications jsonb not null default '{}'::jsonb,
  image_url text,
  source_name text,
  source_url text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vehicles_type_idx on public.vehicles(vehicle_type);
create index if not exists vehicles_brand_idx on public.vehicles(brand);
create index if not exists vehicles_market_idx on public.vehicles(market_country);

alter table public.vehicles enable row level security;

-- Public visitors can read published catalogue records.
create policy "Public can read vehicles"
on public.vehicles for select
to anon, authenticated
using (true);

-- Do not add public insert/update/delete policies.
-- Manage catalogue updates through trusted admin/server workflows only.
