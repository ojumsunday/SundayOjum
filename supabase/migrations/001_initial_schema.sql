-- ============================================================================
-- SUNDAY OJUM — Initial Database Schema & Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL 15+
-- Run this migration first in the Supabase SQL Editor or via Supabase CLI.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Administrator Profiles & Role Verification Helper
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

-- Helper for updated_at timestamps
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

create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

create table if not exists public.article_labels (
  article_id uuid not null references public.articles(id) on delete cascade,
  label_id uuid not null references public.labels(id) on delete cascade,
  primary key (article_id, label_id)
);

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
alter table public.jobs enable row level security;
alter table public.opportunities enable row level security;
alter table public.ad_slots enable row level security;
alter table public.contact_messages enable row level security;

-- admin_profiles: users can view their own profile; only super admins can view all
-- and insert, update, or delete administrator profiles (prevents role escalation).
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

-- categories: public read, admin write
create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- labels: public read, admin write
create policy "Public can read labels"
  on public.labels for select
  using (true);

create policy "Admins can manage labels"
  on public.labels for all
  using (public.is_admin())
  with check (public.is_admin());

-- articles: public reads ONLY published (or scheduled whose time has arrived)
create policy "Public can read published articles"
  on public.articles for select
  using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or (status = 'scheduled' and scheduled_for is not null and scheduled_for <= now())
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

-- article_labels: public reads labels for visible articles, admins manage
create policy "Public can read article labels"
  on public.article_labels for select
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_id
        and (
          (a.status = 'published' and (a.published_at is null or a.published_at <= now()))
          or (a.status = 'scheduled' and a.scheduled_for is not null and a.scheduled_for <= now())
          or public.is_admin()
        )
    )
  );

create policy "Admins can manage article labels"
  on public.article_labels for all
  using (public.is_admin())
  with check (public.is_admin());

-- jobs: public reads published only
create policy "Public can read published jobs"
  on public.jobs for select
  using (status = 'published' or public.is_admin());

create policy "Admins can manage jobs"
  on public.jobs for all
  using (public.is_admin())
  with check (public.is_admin());

-- opportunities: public reads published only
create policy "Public can read published opportunities"
  on public.opportunities for select
  using (status = 'published' or public.is_admin());

create policy "Admins can manage opportunities"
  on public.opportunities for all
  using (public.is_admin())
  with check (public.is_admin());

-- ad_slots: public reads enabled slots only; admins read/manage all
create policy "Public can read enabled ad slots"
  on public.ad_slots for select
  using (enabled = true or public.is_admin());

create policy "Admins can manage ad slots"
  on public.ad_slots for all
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages: anyone can submit; only admins can read/delete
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
-- Optional RPC: Safe view counter increment (only for published articles)
-- ============================================================================
create or replace function public.increment_article_views(target_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.articles
  set views_count = views_count + 1
  where slug = target_slug
    and (
      (status = 'published' and (published_at is null or published_at <= now()))
      or (status = 'scheduled' and scheduled_for is not null and scheduled_for <= now())
    );
end;
$$;

-- ============================================================================
-- Storage Bucket for Featured Article Images
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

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
