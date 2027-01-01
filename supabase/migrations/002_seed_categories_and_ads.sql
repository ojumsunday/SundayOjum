-- ============================================================================
-- SUNDAY OJUM — Seed Categories, Labels & Configurable Ad Placements
-- Run this migration after 001_initial_schema.sql.
-- ============================================================================

insert into public.categories (name, slug, description, display_order)
values
  ('Technology', 'technology', 'Computing infrastructure, software engineering, hardware breakthroughs, and digital systems shaping modern life.', 1),
  ('Artificial Intelligence', 'artificial-intelligence', 'Foundation models, applied machine intelligence, policy, safety, and enterprise adoption.', 2),
  ('Entrepreneurship', 'entrepreneurship', 'Founder insights, company building, product strategy, and lessons from resilient startups.', 3),
  ('Investment', 'investment', 'Venture capital, public markets, private equity, and capital allocation across emerging and global economies.', 4),
  ('Businesses', 'businesses', 'Corporate strategy, operating models, trade, and leadership inside growing institutions.', 5),
  ('Jobs & Careers', 'jobs-and-careers', 'Curated engineering, product, operations, research, and executive roles worldwide.', 6),
  ('Opportunities', 'opportunities', 'Scholarships, research grants, founder fellowships, accelerators, and global competitions.', 7)
on conflict (slug) do nothing;

insert into public.labels (name, slug)
values
  ('Analysis', 'analysis'),
  ('Deep Dive', 'deep-dive'),
  ('Startups', 'startups'),
  ('Policy', 'policy'),
  ('Markets', 'markets'),
  ('Remote Work', 'remote-work'),
  ('Africa Tech', 'africa-tech'),
  ('Leadership', 'leadership'),
  ('AI Safety', 'ai-safety'),
  ('Funding', 'funding'),
  ('Fellowships', 'fellowships'),
  ('Guide', 'guide')
on conflict (slug) do nothing;

insert into public.ad_slots (placement_key, name, description, format, provider, embed_code, enabled, max_height_px)
values
  ('below_nav', 'Below Navigation Banner', 'Leaderboard or responsive banner placed cleanly beneath the main publication header.', 'banner', 'adsterra', '', false, 110),
  ('home_between_sections', 'Homepage Between Sections', 'Horizontal or native banner displayed between editorial sections on the homepage.', 'native_banner', 'adsterra', '', false, 220),
  ('article_in_content', 'Within Article Content', 'Non-intrusive native banner inserted automatically after the third paragraph of articles.', 'native_banner', 'adsterra', '', false, 240),
  ('between_jobs', 'Between Job Listings', 'Sponsored or native unit placed cleanly inside the Jobs & Careers feed.', 'native_banner', 'adsterra', '', false, 180),
  ('sidebar', 'Sidebar Banner', 'Vertical or 300x250 rectangle inside article and category reading sidebars.', 'banner', 'adsterra', '', false, 280),
  ('below_article', 'Below Article Content', 'Native recommendation or banner unit displayed at the conclusion of an article.', 'native_banner', 'adsterra', '', false, 260)
on conflict (placement_key) do nothing;
