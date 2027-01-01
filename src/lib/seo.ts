import { useEffect } from 'react';
import { SITE_URL } from './supabase';
import type { Article, JobListing, OpportunityListing } from '../types/cms';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
  noIndex?: boolean;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function useSeoMeta(config: SeoConfig) {
  useEffect(() => {
    const fullTitle = config.title.includes('SUNDAY OJUM')
      ? config.title
      : `${config.title} — SUNDAY OJUM`;
    document.title = fullTitle;

    const canonicalBase =
      typeof window !== 'undefined' ? window.location.origin : SITE_URL;
    const canonicalUrl = config.canonicalPath
      ? `${canonicalBase}${config.canonicalPath.startsWith('/') ? config.canonicalPath : `/${config.canonicalPath}`}`
      : typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : SITE_URL;

    setMetaTag('name', 'description', config.description);
    setMetaTag('name', 'robots', config.noIndex ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('property', 'og:site_name', 'SUNDAY OJUM');
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', config.description);
    setMetaTag('property', 'og:type', config.ogType || 'website');
    setMetaTag('property', 'og:url', canonicalUrl);

    if (config.ogImage) {
      const absImage = config.ogImage.startsWith('http')
        ? config.ogImage
        : `${canonicalBase}${config.ogImage}`;
      setMetaTag('property', 'og:image', absImage);
      setMetaTag('name', 'twitter:image', absImage);
    }

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', config.description);
    setCanonical(canonicalUrl);

    const existingLd = document.getElementById('sunday-ojum-ld-json');
    if (existingLd) existingLd.remove();

    if (config.structuredData) {
      const script = document.createElement('script');
      script.id = 'sunday-ojum-ld-json';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(config.structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const ld = document.getElementById('sunday-ojum-ld-json');
      if (ld) ld.remove();
    };
  }, [
    config.title,
    config.description,
    config.canonicalPath,
    config.ogType,
    config.ogImage,
    config.noIndex,
    config.structuredData,
  ]);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(
  articles: Article[],
  jobs: JobListing[],
  opportunities: OpportunityListing[],
  baseUrl: string = SITE_URL
): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const staticPaths = [
    { path: '/', freq: 'daily', priority: '1.0' },
    { path: '/category/technology', freq: 'daily', priority: '0.8' },
    { path: '/category/artificial-intelligence', freq: 'daily', priority: '0.8' },
    { path: '/category/entrepreneurship', freq: 'weekly', priority: '0.8' },
    { path: '/category/investment', freq: 'weekly', priority: '0.8' },
    { path: '/category/businesses', freq: 'weekly', priority: '0.8' },
    { path: '/category/jobs-and-careers', freq: 'daily', priority: '0.8' },
    { path: '/category/opportunities', freq: 'daily', priority: '0.8' },
    { path: '/search', freq: 'weekly', priority: '0.6' },
    { path: '/about', freq: 'monthly', priority: '0.5' },
    { path: '/contact', freq: 'monthly', priority: '0.5' },
    { path: '/advertise', freq: 'monthly', priority: '0.6' },
    { path: '/privacy-policy', freq: 'yearly', priority: '0.3' },
    { path: '/terms', freq: 'yearly', priority: '0.3' },
    { path: '/editorial-policy', freq: 'yearly', priority: '0.4' },
    { path: '/disclaimer', freq: 'yearly', priority: '0.3' },
  ];

  const entries: string[] = staticPaths.map(
    (item) => `  <url>
    <loc>${escapeXml(`${cleanBase}${item.path}`)}</loc>
    <changefreq>${item.freq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  );

  for (const article of articles) {
    const mod = article.updatedAt || article.publishedAt;
    entries.push(`  <url>
    <loc>${escapeXml(`${cleanBase}/article/${article.slug}`)}</loc>${
      mod ? `\n    <lastmod>${new Date(mod).toISOString().split('T')[0]}</lastmod>` : ''
    }
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`);
  }

  for (const job of jobs) {
    entries.push(`  <url>
    <loc>${escapeXml(`${cleanBase}/category/jobs-and-careers?role=${encodeURIComponent(job.slug)}`)}</loc>
    <lastmod>${new Date(job.updatedAt || job.createdAt).toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  for (const opp of opportunities) {
    entries.push(`  <url>
    <loc>${escapeXml(`${cleanBase}/category/opportunities?item=${encodeURIComponent(opp.slug)}`)}</loc>
    <lastmod>${new Date(opp.updatedAt || opp.createdAt).toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`;
}

export function buildArticleJsonLd(article: Article, url: string): Record<string, unknown> {
  const imageUrl = article.featuredImageUrl.startsWith('http')
    ? article.featuredImageUrl
    : `${SITE_URL}${article.featuredImageUrl}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    image: [imageUrl],
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt || article.publishedAt || article.createdAt,
    author: [
      {
        '@type': 'Person',
        name: article.authorName,
        jobTitle: article.authorRole,
      },
    ],
    publisher: {
      '@type': 'Organization',
      name: 'SUNDAY OJUM',
      url: SITE_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    articleSection: article.category?.name,
    keywords: article.labels.map((l) => l.name).join(', '),
  };
}
