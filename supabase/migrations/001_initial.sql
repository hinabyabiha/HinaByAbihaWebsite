create extension if not exists pgcrypto;

create table if not exists public.categories (id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.designs (id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null, short_description text not null default '', description text not null default '', category_id uuid references public.categories(id) on delete set null, tags text[] not null default '{}', thumbnail_url text, thumbnail_storage_path text, status text not null default 'draft' check(status in ('draft','published')), is_featured boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.designs add column if not exists thumbnail_storage_path text;
create table if not exists public.design_images (id uuid primary key default gen_random_uuid(), design_id uuid not null references public.designs(id) on delete cascade, url text not null, storage_path text, alt_text text not null default '', sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.packages (id uuid primary key default gen_random_uuid(), name text not null, short_description text not null default '', price_type text not null default 'quote' check(price_type in ('from','fixed','quote')), price numeric, duration text, includes text[] not null default '{}', badge text, image_url text, is_visible boolean not null default true, show_on_home boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.package_addons (id uuid primary key default gen_random_uuid(), name text not null, price numeric, price_note text, sort_order int not null default 0, is_visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.inquiries (id uuid primary key default gen_random_uuid(), type text not null check(type in ('booking','quote')), name text not null, phone text not null, email text, occasion text, preferred_date date, location text, service_mode text, people_count int, coverage text, design_id uuid references public.designs(id) on delete set null, design_title_snapshot text, package_id uuid references public.packages(id) on delete set null, package_name_snapshot text, budget text, message text not null default '', reference_images text[] not null default '{}', status text not null default 'new' check(status in ('new','contacted','quoted','confirmed','completed','cancelled')), admin_notes text, quoted_price numeric, is_read boolean not null default false, ip_hash text, consent boolean not null default false, notification_status jsonb not null default '{"whatsapp":"skipped","email_owner":"skipped","email_customer":"skipped"}'::jsonb, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.blocked_dates (id uuid primary key default gen_random_uuid(), date date unique not null, reason text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.testimonials (id uuid primary key default gen_random_uuid(), name text not null, text text not null, photo_url text, rating int check(rating between 1 and 5), is_visible boolean not null default false, is_sample boolean not null default false, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.faqs (id uuid primary key default gen_random_uuid(), question text not null, answer text not null, is_visible boolean not null default true, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.site_settings (id int primary key default 1 check(id=1), settings jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());

alter table public.categories enable row level security;
alter table public.designs enable row level security;
alter table public.design_images enable row level security;
alter table public.packages enable row level security;
alter table public.package_addons enable row level security;
alter table public.inquiries enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;

create policy "public read categories" on public.categories for select to anon, authenticated using (true);
create policy "public published designs" on public.designs for select to anon, authenticated using (status='published');
create policy "public images published designs" on public.design_images for select to anon, authenticated using (exists(select 1 from public.designs d where d.id=design_id and d.status='published'));
create policy "public visible packages" on public.packages for select to anon, authenticated using (is_visible=true);
create policy "public visible addons" on public.package_addons for select to anon, authenticated using (is_visible=true);
-- Public clients call a narrow API that returns dates only.
create policy "public visible testimonials" on public.testimonials for select to anon, authenticated using (is_visible=true and is_sample=false);
create policy "public visible faqs" on public.faqs for select to anon, authenticated using (is_visible=true);
-- The settings row contains the configured owner email for RLS identity checks.
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path=public as $$ select coalesce((auth.jwt()->>'email')=(select settings->>'adminEmail' from public.site_settings where id=1),false) $$;
revoke all on function public.is_owner() from public; grant execute on function public.is_owner() to authenticated;
-- Settings are served through the server helper; do not grant anon direct table reads.
create policy "admin full access" on public.categories for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.designs for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.design_images for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.packages for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.package_addons for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.inquiries for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.blocked_dates for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.testimonials for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.faqs for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "admin full access" on public.site_settings for all to authenticated using (public.is_owner()) with check (public.is_owner());

insert into storage.buckets(id,name,public) values ('designs','designs',true),('inquiry-refs','inquiry-refs',false) on conflict(id) do nothing;
create policy "public view design files" on storage.objects for select to anon, authenticated using (bucket_id='designs');
create policy "owner uploads design files" on storage.objects for insert to authenticated with check (bucket_id='designs' and public.is_owner());
create policy "owner edits design files" on storage.objects for all to authenticated using (bucket_id in ('designs','inquiry-refs') and public.is_owner()) with check (bucket_id in ('designs','inquiry-refs') and public.is_owner());

-- Explicit grants accompany RLS policies; RLS alone does not grant table access.
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.categories, public.designs, public.design_images, public.packages, public.package_addons, public.testimonials, public.faqs to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;


