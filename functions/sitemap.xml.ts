// Cloudflare Pages Function: Dynamic XML Sitemap at /sitemap.xml
// Reads published articles, jobs, and opportunities directly from Supabase
// using the PUBLIC anon key (safe because Row Level Security restricts reads
// to published items only).

interface Env {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SITE_URL?: string;
}

const STATIC_PATHS = [
  '/',
  '/category/technology',
  '/category/artificial-intelligence',
  '/category/entrepreneurship',
  '/category/investment',
  '/category/businesses',
  '/category/jobs-and-careers',
  '/category/opportunities',
  '/search',
  '/about',
  '/contact',
  '/advertise',
  '/privacy-policy',
  '/terms',
  '/editorial-policy',
  '/disclaimer',
];

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function onRequestGet(context: { env: Env; request: Request }): Promise<Response> {
  const { env, request } = context;
  const origin = new URL(request.url).origin;
  const siteUrl = (env.VITE_SITE_URL || origin).replace(/\/$/, '');
  const supabaseUrl = env.VITE_SUPABASE_URL?.replace(/\/$/, '');
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY;

  const urls: Array<{ loc: string; lastmod?: string; changefreq: string; priority: string }> =
    STATIC_PATHS.map((path) => ({
      loc: `${siteUrl}${path}`,
      changefreq: path === '/' ? 'daily' : 'weekly',
      priority: path === '/' ? '1.0' : path.startsWith('/category/') ? '0.8' : '0.5',
    }));

  if (supabaseUrl && supabaseKey) {
    try {
      const headers = {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      };

      const articlesRes = await fetch(
        `${supabaseUrl}/rest/v1/articles?select=slug,updated_at,published_at,scheduled_for&or=(status.eq.published,status.eq.scheduled)&order=published_at.desc.nullslast&limit=1000`,
        { headers }
      );

      if (articlesRes.ok) {
        const articles = (await articlesRes.json()) as Array<{
          slug: string;
          updated_at?: string;
          published_at?: string;
          scheduled_for?: string;
        }>;
        for (const a of articles) {
          const dateVal = a.updated_at || a.published_at || a.scheduled_for;
          urls.push({
            loc: `${siteUrl}/article/${encodeURIComponent(a.slug)}`,
            lastmod: dateVal ? new Date(dateVal).toISOString().split('T')[0] : undefined,
            changefreq: 'weekly',
            priority: '0.9',
          });
        }
      }
    } catch {
      // Fallback gracefully to static sitemap entries on transient errors.
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=1800',
    },
  });
}
