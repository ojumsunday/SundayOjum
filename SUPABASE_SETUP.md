# SUNDAY OJUM — Supabase & Cloudflare Pages Setup Guide

SUNDAY OJUM is designed to run cleanly in two modes:

1. **Local Preview Mode (before Supabase is connected):** Uses clearly marked sample articles, jobs, and opportunities stored locally in your browser so you can inspect the full publication and test the admin dashboard immediately.
2. **Production Mode (Supabase connected):** Connects to your own Supabase PostgreSQL database, Supabase Auth, and Supabase Storage bucket (`media`) with strict Row Level Security (RLS) policies.

---

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`https://<your-ref>.supabase.co`)
   - **anon / public key** (safe to expose in the frontend when RLS is enabled)
3. **Never** place the `service_role` key in any `VITE_*` environment variable or frontend code.

---

## 2. Run the SQL Migrations

Open **SQL Editor** in your Supabase dashboard and run these files in order:

1. `supabase/migrations/001_initial_schema.sql`
   - Creates `admin_profiles`, `categories`, `labels`, `articles`, `article_labels`, `article_view_events`, `jobs`, `opportunities`, `ad_slots`, and `contact_messages`.
   - Safe to reapply without losing tables or data (`if not exists` for tables/indexes and `drop ... if exists` before recreating triggers and RLS policies).
   - Enables Row Level Security on every table so public visitors can only read published articles, scheduled articles whose `scheduled_for` time has arrived, published jobs/opportunities, and enabled ad slots. Drafts and future scheduled articles are never exposed publicly.
   - Uses a shared `public.is_article_public()` helper across article policies, article-label policies, and view tracking so visibility rules stay consistent.
   - Protects `public.increment_article_views(target_slug)` with input validation, a 15-minute atomic per-viewer cooldown (using SHA-256 hashes inside the RLS-locked `article_view_events` table—raw IPs are never stored), a 10-second fallback cooldown if proxy headers are absent, and explicit `revoke`/`grant` execution permissions.
   - Configures the public `media` Storage bucket with admin/editor upload, update, and delete policies.
2. `supabase/migrations/002_seed_categories_and_ads.sql`
   - Seeds the 7 publication categories, editorial labels, and all 6 configurable Adsterra placement slots.

---

## 3. Create Your First Administrator Account (Secure Setup)

Do **not** enable public registration for administrator accounts. Provision the first super administrator directly through the Supabase Dashboard and SQL Editor:

1. Disable public sign-ups first under **Authentication → Sign In / Providers → Email** so unauthorized visitors cannot self-register.
2. Go to **Authentication → Users** in Supabase and click **Add user → Create new user**.
3. Enter your administrator email and a strong password, and check **Auto Confirm User**.
4. Copy the new user's UUID and run this query in the **SQL Editor** (the SQL Editor runs with elevated database privileges and bypasses RLS to bootstrap the first account):

```sql
insert into public.admin_profiles (id, email, full_name, role)
values ('PASTE-USER-UUID-HERE', 'your-email@domain.com', 'Sunday Ojum', 'admin')
on conflict (id) do update set role = 'admin';
```

### Role Permissions

- **`admin` (Super Administrator):** Checked by `public.is_super_admin()`. Has full access to editorial content, media uploads, ad placements, and inbox messages **plus** exclusive permission to view all profiles and insert, update, or delete rows in `public.admin_profiles`.
- **`editor` (Editorial Staff):** Checked by `public.is_admin()` (alongside `admin`). Has full content-management access (articles, categories, labels, jobs, opportunities, media uploads, ad slots, and contact messages). Editors can read only their own `admin_profiles` row and **cannot** change their own role, create new admin accounts, or modify/delete any administrator profile.

---

## 4. Scheduled Publishing Behavior

- Articles saved with `status = 'draft'` remain private to administrators and editors.
- Articles saved with `status = 'scheduled'` require a `scheduled_for` timestamp and remain hidden from public visitors, article labels, the view counter, and `/sitemap.xml` until `scheduled_for <= now()`.
- Once the scheduled timestamp arrives, `public.is_article_public()` automatically makes the article publicly readable without requiring a manual status flip.

---

## 5. Configure Environment Variables

Create a `.env` file locally (never commit `.env` to Git):

```env
VITE_SITE_URL="https://sundayojum.com"
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"
```

---

## 6. Deploy to Cloudflare Pages via GitHub

1. Push this repository to GitHub.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repository.
3. Configure the build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add Environment Variables under **Settings → Environment variables**:
   - `VITE_SITE_URL`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Cloudflare Pages automatically detects:
   - `public/_redirects` for SPA routing (`/article/...`, `/category/...`, `/admin`)
   - `public/_headers` for security & asset caching
   - `functions/sitemap.xml.ts` for a **live XML sitemap** queried directly from your Supabase project (returning only published and due scheduled articles under RLS) whenever crawlers request `/sitemap.xml`.

---

## 7. Configuring Adsterra Ads

1. Sign in at `/admin` using your administrator account.
2. Open the **Advertisements** tab.
3. Choose any of the 6 positions (`Below Navigation`, `Homepage Between Sections`, `Within Article Content`, `Between Job Listings`, `Sidebar`, `Below Article Content`).
4. Paste your Adsterra **Native Banner** or **Banner** HTML/script code, enable the slot, and save.
5. Each ad renders inside a sandboxed iframe so third-party scripts cannot break layout, navigation, or mobile usability.
