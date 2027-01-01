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
   - Creates `admin_profiles`, `categories`, `labels`, `articles`, `article_labels`, `jobs`, `opportunities`, `ad_slots`, and `contact_messages`.
   - Enables Row Level Security on every table so public visitors can only read published content and enabled ad slots.
   - Configures the public `media` Storage bucket with admin-only upload/delete policies.
2. `supabase/migrations/002_seed_categories_and_ads.sql`
   - Seeds the 7 publication categories, editorial labels, and all 6 configurable Adsterra placement slots.

---

## 3. Create Your First Administrator Account

1. Go to **Authentication → Users** in Supabase and click **Add user → Create new user**.
2. Enter your administrator email and a strong password, and check **Auto Confirm User**.
3. Copy the new user's UUID and run this query in the **SQL Editor**:

```sql
insert into public.admin_profiles (id, email, full_name, role)
values ('PASTE-USER-UUID-HERE', 'your-email@domain.com', 'Sunday Ojum', 'admin')
on conflict (id) do update set role = 'admin';
```

4. Optionally disable public sign-ups under **Authentication → Sign In / Providers → Email** so only invited administrators can sign in.

---

## 4. Configure Environment Variables

Create a `.env` file locally (never commit `.env` to Git):

```env
VITE_SITE_URL="https://sundayojum.com"
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"
```

---

## 5. Deploy to Cloudflare Pages via GitHub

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
   - `functions/sitemap.xml.ts` for a **live XML sitemap** queried directly from your published Supabase articles whenever crawlers request `/sitemap.xml`.

---

## 6. Configuring Adsterra Ads

1. Sign in at `/admin` using your administrator account.
2. Open the **Advertisements** tab.
3. Choose any of the 6 positions (`Below Navigation`, `Homepage Between Sections`, `Within Article Content`, `Between Job Listings`, `Sidebar`, `Below Article Content`).
4. Paste your Adsterra **Native Banner** or **Banner** HTML/script code, enable the slot, and save.
5. Each ad renders inside a sandboxed iframe so third-party scripts cannot break layout, navigation, or mobile usability.
