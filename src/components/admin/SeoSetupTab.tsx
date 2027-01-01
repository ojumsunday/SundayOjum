import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { generateSitemapXml } from '../../lib/seo';
import { SITE_URL } from '../../lib/supabase';

export function SeoTab() {
  const { publishedArticles, publishedJobs, publishedOpportunities, notify } = useCms();
  const [siteUrl, setSiteUrl] = useState(SITE_URL);
  const [copied, setCopied] = useState(false);

  const sitemapXml = useMemo(
    () =>
      generateSitemapXml(
        publishedArticles,
        publishedJobs,
        publishedOpportunities,
        siteUrl || SITE_URL
      ),
    [publishedArticles, publishedJobs, publishedOpportunities, siteUrl]
  );

  const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/*\n\nSitemap: ${
    (siteUrl || SITE_URL).replace(/\/$/, '')
  }/sitemap.xml`;

  const handleDownloadSitemap = () => {
    const blob = new Blob([sitemapXml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Downloaded updated sitemap.xml.', 'success');
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify('Copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Unable to access clipboard.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">SEO & Dynamic Sitemap</h2>
        <p className="text-sm text-[#70706B] mt-1 max-w-2xl">
          Every newly published article, job, and opportunity is automatically included here. On
          Cloudflare Pages, <code className="font-mono text-xs">/sitemap.xml</code> is served live
          from Supabase via <code className="font-mono text-xs">functions/sitemap.xml.ts</code>.
        </p>
      </div>

      <div className="bg-white border border-[#E5E5E0] p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
              Canonical Site URL
            </label>
            <input
              type="url"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7F4] border border-[#E5E5E0]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopy(sitemapXml)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E5E0] hover:border-[#0B0B0A]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#3F6212]" /> : <Copy className="w-3.5 h-3.5" />}
              Copy XML
            </button>
            <button
              type="button"
              onClick={handleDownloadSitemap}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
            >
              <Download className="w-3.5 h-3.5" /> Download sitemap.xml
            </button>
          </div>
        </div>

        <pre className="p-4 bg-[#F7F7F4] border border-[#E5E5E0] text-xs font-mono text-[#0B0B0A] overflow-x-auto max-h-96">
          {sitemapXml}
        </pre>
      </div>

      <div className="bg-white border border-[#E5E5E0] p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B0B0A]">
            robots.txt
          </h3>
          <button
            type="button"
            onClick={() => void handleCopy(robotsTxt)}
            className="text-xs font-medium text-[#3F6212] hover:underline"
          >
            Copy
          </button>
        </div>
        <pre className="p-4 bg-[#F7F7F4] border border-[#E5E5E0] text-xs font-mono text-[#0B0B0A]">
          {robotsTxt}
        </pre>
      </div>
    </div>
  );
}

export function SupabaseSetupTab() {
  const { isSupabaseConnected } = useCms();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">
          Supabase & Cloudflare Pages Setup
        </h2>
        <p className="text-sm text-[#70706B] mt-1">
          Full instructions are also included in <code className="font-mono text-xs">SUPABASE_SETUP.md</code>{' '}
          inside the repository root.
        </p>
      </div>

      <div
        className={`p-5 border ${
          isSupabaseConnected
            ? 'bg-[#ECFCCB] border-[#84CC16] text-[#1A2E05]'
            : 'bg-[#F7F7F4] border-[#0B0B0A] text-[#0B0B0A]'
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.06em]">
          Connection Status
        </p>
        <p className="mt-1 font-serif text-xl font-semibold">
          {isSupabaseConnected
            ? 'Connected to Supabase PostgreSQL'
            : 'Running in Local Preview Mode (Supabase not yet configured)'}
        </p>
        <p className="mt-1.5 text-sm opacity-90">
          {isSupabaseConnected
            ? 'Articles, jobs, opportunities, media uploads, contact inquiries, and ad settings are synced directly with your Supabase project under Row Level Security.'
            : 'Changes are currently saved in this browser for safe testing. Connect a Supabase project via environment variables to enable live multi-user publishing, cloud Storage, and Supabase Auth.'}
        </p>
      </div>

      <div className="bg-white border border-[#E5E5E0] p-6 space-y-5 text-sm text-[#2A2A27] leading-relaxed">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
            01. Run SQL Migrations
          </h3>
          <p className="mt-1">
            Open your Supabase SQL Editor and run these repository files in order:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 font-mono text-xs">
            <li>supabase/migrations/001_initial_schema.sql</li>
            <li>supabase/migrations/002_seed_categories_and_ads.sql</li>
          </ul>
        </div>

        <div className="pt-4 border-t border-[#E5E5E0]">
          <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
            02. Create Your Administrator User
          </h3>
          <p className="mt-1">
            Add a user inside Supabase Authentication → Users, copy their UUID, and grant access:
          </p>
          <pre className="mt-2 p-3.5 bg-[#F7F7F4] border border-[#E5E5E0] text-xs font-mono overflow-x-auto">
{`insert into public.admin_profiles (id, email, full_name, role)
values ('PASTE-USER-UUID', 'admin@sundayojum.com', 'Sunday Ojum', 'admin')
on conflict (id) do update set role = 'admin';`}
          </pre>
        </div>

        <div className="pt-4 border-t border-[#E5E5E0]">
          <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
            03. Add Public Environment Variables
          </h3>
          <p className="mt-1">
            Configure these variables locally in <code className="font-mono text-xs">.env</code> and
            inside Cloudflare Pages → Settings → Environment variables. Never expose{' '}
            <code className="font-mono text-xs">service_role</code> keys in the frontend.
          </p>
          <pre className="mt-2 p-3.5 bg-[#F7F7F4] border border-[#E5E5E0] text-xs font-mono overflow-x-auto">
{`VITE_SITE_URL="https://sundayojum.com"
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"`}
          </pre>
        </div>

        <div className="pt-4 border-t border-[#E5E5E0]">
          <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
            04. Deploy via GitHub to Cloudflare Pages
          </h3>
          <p className="mt-1">
            Set Build Command to <code className="font-mono text-xs">npm run build</code> and Build
            Output Directory to <code className="font-mono text-xs">dist</code>. SPA redirects,
            cache headers, and live <code className="font-mono text-xs">/sitemap.xml</code> are
            already configured.
          </p>
        </div>
      </div>
    </div>
  );
}
