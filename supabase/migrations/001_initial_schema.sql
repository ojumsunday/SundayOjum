-- ============================================================================
-- SUNDAY OJUM — Initial Database Schema & Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL 15+
-- Run this migration first in the Supabase SQL Editor or via Supabase CLI.
-- Safe to reapply: preserves existing tables/data and uses IF EXISTS guards
-- for triggers and RLS policies to avoid duplicate-object errors.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Administrator Profiles & Role Verification Helpers
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Editorial Administrator',
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Security definer helper for editorial access (admin and editor roles)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

-- Security definer helper for privileged account management (admin role only)
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Single source of truth for public article visibility (used by RLS & view RPC)
-- Excludes drafts, future published_at timestamps, and future/null scheduled_for.
create or replace function public.is_article_public(
  p_status text,
  p_published_at timestamptz,
  p_scheduled_for timestamptz
)
returns boolean
language sql
stable
set search_path = public
as $$
  select
    (p_status = 'published' and (p_published_at is null or p_published_at <= now()))
    or (p_status = 'scheduled' and p_scheduled_for is not null and p_scheduled_for <= now());
$$;

-- Helper for updated_at timestamps (trigger-only)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Categories & Labels
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.labels (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Articles & Many-to-Many Labels
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  featured_image_url text,
  image_alt text,
  image_caption text,
  category_id uuid not null references public.categories(id) on delete restrict,
  author_name text not null default 'Sunday Ojum Editorial',
  author_role text not null default 'Editorial Desk',
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled')),
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_sample boolean not null default false,
  views_count integer not null default 0,
  read_time_minutes integer not null default 4,
  seo_title text,
  seo_description text,
  canonical_url text,
  published_at timestamptz,
  scheduled_for timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'C')
  ) stored
);

create index if not exists idx_articles_slug on public.articles(slug);
create index if not exists idx_articles_status_pub on public.articles(status, published_at desc);
create index if not exists idx_articles_scheduled on public.articles(status, scheduled_for);
create index if not exists idx_articles_category on public.articles(category_id);
create index if not exists idx_articles_search on public.articles using gin(search_vector);

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

create table if not exists public.article_labels (
  article_id uuid not null references public.articles(id) on delete cascade,
  label_id uuid not null references public.labels(id) on delete cascade,
  primary key (article_id, label_id)
);

-- Internal cooldown table to prevent abusive article view-count inflation.
-- Stores only SHA-256 viewer hashes (never raw IPs) and has no public policies.
create table if not exists public.article_view_events (
  article_id uuid not null references public.articles(id) on delete cascade,
  viewer_hash text not null,
  last_viewed_at timestamptz not null default now(),
  primary key (article_id, viewer_hash)
);

create index if not exists idx_article_view_events_last_viewed
  on public.article_view_events(last_viewed_at);

-- ----------------------------------------------------------------------------
-- 4. Job Announcements
-- ----------------------------------------------------------------------------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  company text not null,
  location text not null,
  work_mode text not null default 'Hybrid' check (work_mode in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null default 'Full-time' check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Internship', 'Fellowship')),
  salary_range text,
  deadline date,
  apply_url text not null,
  summary text not null default '',
  description text not null default '',
  requirements text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  is_featured boolean not null default false,
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_jobs_status_pub on public.jobs(status, published_at desc);

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Scholarships, Grants & Fellowships (Opportunities)
-- ----------------------------------------------------------------------------
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  organization text not null,
  opportunity_type text not null default 'scholarship' check (opportunity_type in ('scholarship', 'grant', 'fellowship', 'accelerator', 'competition')),
  location text not null default 'Global',
  funding_amount text,
  deadline date,
  apply_url text not null,
  summary text not null default '',
  description text not null default '',
  eligibility text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  is_featured boolean not null default false,
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_status_pub on public.opportunities(status, published_at desc);

drop trigger if exists trg_opportunities_updated_at on public.opportunities;
create trigger trg_opportunities_updated_at
  before update on public.opportunities
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Advertisement Placements (Adsterra & Custom Third-Party Networks)
-- ----------------------------------------------------------------------------
create table if not exists public.ad_slots (
  id uuid primary key default gen_random_uuid(),
  placement_key text not null unique check (
    placement_key in (
      'below_nav',
      'home_between_sections',
      'article_in_content',
      'between_jobs',
      'sidebar',
      'below_article'
    )
  ),
  name text not null,
  description text not null default '',
  format text not null default 'banner' check (format in ('banner', 'native_banner', 'responsive')),
  provider text not null default 'adsterra' check (provider in ('adsterra', 'custom')),
  embed_code text not null default '',
  enabled boolean not null default false,
  max_height_px integer not null default 280,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_ad_slots_updated_at on public.ad_slots;
create trigger trg_ad_slots_updated_at
  before update on public.ad_slots
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Contact & Advertising Inquiry Submissions
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  inquiry_type text not null default 'general' check (inquiry_type in ('general', 'editorial', 'advertising', 'correction')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Enable Row Level Security (RLS) on ALL Tables
-- ============================================================================
alter table public.admin_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.labels enable row level security;
alter table public.articles enable row level security;
alter table public.article_labels enable row level security;
alter table public.article_view_events enable row level security;
alter table public.jobs enable row level security;
alter table public.opportunities enable row level security;
alter table public.ad_slots enable row level security;
alter table public.contact_messages enable row level security;

-- admin_profiles: users can view their own profile; only super admins can view all
-- and insert, update, or delete administrator profiles (prevents role escalation).
drop policy if exists "Admins can view admin profiles" on public.admin_profiles;
drop policy if exists "Super admins can manage profiles" on public.admin_profiles;
drop policy if exists "Users can view own profile or super admins view all" on public.admin_profiles;
drop policy if exists "Super admins can insert profiles" on public.admin_profiles;
drop policy if exists "Super admins can update profiles" on public.admin_profiles;
drop policy if exists "Super admins can delete profiles" on public.admin_profiles;

create policy "Users can view own profile or super admins view all"
  on public.admin_profiles for select
  using (auth.uid() = id or public.is_super_admin());

create policy "Super admins can insert profiles"
  on public.admin_profiles for insert
  with check (public.is_super_admin());

create policy "Super admins can update profiles"
  on public.admin_profiles for update
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "Super admins can delete profiles"
  on public.admin_profiles for delete
  using (public.is_super_admin());

-- categories: public read, admin/editor write
drop policy if exists "Public can read categories" on public.categories;
drop policy if exists "Admins can manage categories" on public.categories;

create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- labels: public read, admin/editor write
drop policy if exists "Public can read labels" on public.labels;
drop policy if exists "Admins can manage labels" on public.labels;

create policy "Public can read labels"
  on public.labels for select
  using (true);

create policy "Admins can manage labels"
  on public.labels for all
  using (public.is_admin())
  with check (public.is_admin());

-- articles: public reads ONLY published or due scheduled articles (never drafts/future)
drop policy if exists "Public can read published articles" on public.articles;
drop policy if exists "Admins can insert articles" on public.articles;
drop policy if exists "Admins can update articles" on public.articles;
drop policy if exists "Admins can delete articles" on public.articles;

create policy "Public can read published articles"
  on public.articles for select
  using (
    public.is_article_public(status, published_at, scheduled_for)
    or public.is_admin()
  );

create policy "Admins can insert articles"
  on public.articles for insert
  with check (public.is_admin());

create policy "Admins can update articles"
  on public.articles for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete articles"
  on public.articles for delete
  using (public.is_admin());

-- article_labels: public reads labels ONLY for publicly visible articles; admin/editor manage
drop policy if exists "Public can read article labels" on public.article_labels;
drop policy if exists "Admins can manage article labels" on public.article_labels;

create policy "Public can read article labels"
  on public.article_labels for select
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_id
        and (
          public.is_article_public(a.status, a.published_at, a.scheduled_for)
          or public.is_admin()
        )
    )
  );

create policy "Admins can manage article labels"
  on public.article_labels for all
  using (public.is_admin())
  with check (public.is_admin());

-- article_view_events: RLS enabled with NO client policies (deny all direct access).
-- Accessed exclusively inside public.increment_article_views() security definer RPC.

-- jobs: public reads published only
drop policy if exists "Public can read published jobs" on public.jobs;
drop policy if exists "Admins can manage jobs" on public.jobs;

create policy "Public can read published jobs"
  on public.jobs for select
  using (status = 'published' or public.is_admin());

create policy "Admins can manage jobs"
  on public.jobs for all
  using (public.is_admin())
  with check (public.is_admin());

-- opportunities: public reads published only
drop policy if exists "Public can read published opportunities" on public.opportunities;
drop policy if exists "Admins can manage opportunities" on public.opportunities;

create policy "Public can read published opportunities"
  on public.opportunities for select
  using (status = 'published' or public.is_admin());

create policy "Admins can manage opportunities"
  on public.opportunities for all
  using (public.is_admin())
  with check (public.is_admin());

-- ad_slots: public reads enabled slots only; admin/editor read/manage all
drop policy if exists "Public can read enabled ad slots" on public.ad_slots;
drop policy if exists "Admins can manage ad slots" on public.ad_slots;

create policy "Public can read enabled ad slots"
  on public.ad_slots for select
  using (enabled = true or public.is_admin());

create policy "Admins can manage ad slots"
  on public.ad_slots for all
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages: anyone can submit; only admin/editor can read/delete
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
drop policy if exists "Admins can read contact messages" on public.contact_messages;
drop policy if exists "Admins can delete contact messages" on public.contact_messages;

create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (true);

create policy "Admins can read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- ============================================================================
-- Safe Rate-Limited View Counter RPC (only for publicly visible articles)
-- ============================================================================
create or replace function public.increment_article_views(target_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := btrim(coalesce(target_slug, ''));
  v_article_id uuid;
  v_headers jsonb := '{}'::jsonb;
  v_client_ip text;
  v_user_agent text;
  v_viewer_key text;
  v_viewer_hash text;
  v_cooldown interval := interval '15 minutes';
  v_rows integer := 0;
begin
  -- Validate slug input
  if v_slug = '' or char_length(v_slug) > 120 then
    return;
  end if;

  -- Only count views for articles that are currently publicly visible
  select a.id
    into v_article_id
  from public.articles a
  where a.slug = v_slug
    and public.is_article_public(a.status, a.published_at, a.scheduled_for)
  limit 1;

  if v_article_id is null then
    return;
  end if;

  -- Derive a privacy-safe SHA-256 viewer hash from request headers (never store raw IPs)
  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  exception
    when others then
      v_headers := '{}'::jsonb;
  end;

  v_client_ip := coalesce(
    nullif(btrim(split_part(coalesce(v_headers->>'cf-connecting-ip', ''), ',', 1)), ''),
    nullif(btrim(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1)), ''),
    nullif(btrim(coalesce(v_headers->>'x-real-ip', '')), '')
  );
  v_user_agent := left(coalesce(v_headers->>'user-agent', ''), 200);

  if auth.uid() is not null then
    v_viewer_key := 'u:' || auth.uid()::text;
  elsif v_client_ip is not null then
    v_viewer_key := 'ip:' || v_client_ip || '|ua:' || v_user_agent;
  else
    -- Stricter fallback cooldown when proxy headers are unavailable
    v_viewer_key := 'unknown-client';
    v_cooldown := interval '10 seconds';
  end if;

  -- Built-in pg_catalog SHA-256 avoids extension schema lookup issues
  v_viewer_hash := encode(sha256(convert_to(v_viewer_key, 'UTF8')), 'hex');

  -- Atomically enforce cooldown per (article_id, viewer_hash)
  insert into public.article_view_events (article_id, viewer_hash, last_viewed_at)
  values (v_article_id, v_viewer_hash, now())
  on conflict (article_id, viewer_hash) do update
    set last_viewed_at = now()
  where public.article_view_events.last_viewed_at <= now() - v_cooldown;

  get diagnostics v_rows = row_count;

  if v_rows > 0 then
    update public.articles
    set views_count = views_count + 1
    where id = v_article_id;
  end if;

  -- Opportunistically prune expired throttle entries
  if random() < 0.02 then
    delete from public.article_view_events
    where last_viewed_at < now() - interval '1 day';
  end if;
end;
$$;

-- ============================================================================
-- Explicit Function Execution Permissions (Least Privilege)
-- ============================================================================
revoke all on function public.set_updated_at() from public;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

revoke all on function public.is_super_admin() from public;
grant execute on function public.is_super_admin() to anon, authenticated;

revoke all on function public.is_article_public(text, timestamptz, timestamptz) from public;
grant execute on function public.is_article_public(text, timestamptz, timestamptz) to anon, authenticated;

revoke all on function public.increment_article_views(text) from public;
grant execute on function public.increment_article_views(text) to anon, authenticated;

-- Revoke direct client table access to internal view throttle table
revoke all on table public.article_view_events from public, anon, authenticated;

-- ============================================================================
-- Storage Bucket for Featured Article Images
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media assets" on storage.objects;
drop policy if exists "Admins can upload media assets" on storage.objects;
drop policy if exists "Admins can update media assets" on storage.objects;
drop policy if exists "Admins can delete media assets" on storage.objects;

create policy "Public can view media assets"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Admins can upload media assets"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

create policy "Admins can update media assets"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin());

create policy "Admins can delete media assets"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());
