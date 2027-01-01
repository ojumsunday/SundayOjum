import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Share2 } from 'lucide-react';
import { AdsterraBanner320x50 } from '../components/ads/AdsterraBanner320x50';
import { AdsterraNativeBanner } from '../components/ads/AdsterraNativeBanner';
import { AdSlotBanner } from '../components/AdSlotBanner';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleContentRenderer } from '../components/ArticleContentRenderer';
import { EditorialImage } from '../components/EditorialImage';
import { useCms } from '../context/CmsContext';
import { formatDate } from '../lib/format';
import { buildArticleJsonLd, useSeoMeta } from '../lib/seo';

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { publishedArticles, recordArticleView, notify } = useCms();
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const viewRecorded = useRef<string | null>(null);

  const article = useMemo(
    () => publishedArticles.find((a) => a.slug === slug),
    [publishedArticles, slug]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const sameCategory = publishedArticles.filter(
      (a) => a.id !== article.id && a.categoryId === article.categoryId
    );
    const others = publishedArticles.filter(
      (a) => a.id !== article.id && a.categoryId !== article.categoryId
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [article, publishedArticles]);

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : `https://sundayojum.com/article/${slug || ''}`;

  useSeoMeta({
    title: article ? article.seoTitle || article.title : 'Article Not Found',
    description: article
      ? article.seoDescription || article.excerpt
      : 'Read independent analysis and reporting on SUNDAY OJUM.',
    canonicalPath: article?.canonicalUrl || `/article/${slug || ''}`,
    ogType: 'article',
    ogImage: article?.featuredImageUrl,
    structuredData: article ? buildArticleJsonLd(article, currentUrl) : undefined,
  });

  useEffect(() => {
    if (article && viewRecorded.current !== article.slug) {
      viewRecorded.current = article.slug;
      recordArticleView(article.slug);
    }
  }, [article, recordArticleView]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      notify('Article link copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Copy the URL from your browser address bar.', 'info');
    }
  };

  if (!article) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0B0B0A]">Article not found</h1>
        <p className="mt-3 text-sm text-[#4A4A46]">
          This story may be unpublished, scheduled for later release, or moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
        </Link>
      </main>
    );
  }

  return (
    <>
      {/* Subtle reading progress hairline */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 z-30 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#84CC16] transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-[#70706B] mb-6">
          <Link to="/" className="hover:text-[#0B0B0A]">Home</Link>
          {article.category && (
            <>
              <span className="mx-2">/</span>
              <Link
                to={`/category/${article.category.slug}`}
                className="text-[#3F6212] font-medium hover:text-[#0B0B0A]"
              >
                {article.category.name}
              </Link>
            </>
          )}
        </nav>

        {/* Article Header */}
        <header className="max-w-4xl pb-8 border-b border-[#E5E5E0]">
          <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-[#4A4A46]">
            {article.category && (
              <span className="font-semibold text-[#3F6212]">{article.category.name}</span>
            )}
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">
              {formatDate(article.publishedAt || article.createdAt)}
            </span>
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
            {article.isSample && (
              <>
                <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                <span className="text-[#70706B]">Sample testing article</span>
              </>
            )}
          </div>

          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0B0B0A]">
            {article.title}
          </h1>

          <p className="mt-4 text-lg sm:text-[19px] text-[#4A4A46] leading-[1.55] max-w-3xl">
            {article.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm">
              <span className="font-semibold text-[#0B0B0A]">{article.authorName}</span>
              <span aria-hidden="true" className="mx-2 text-[#B5B5AD]">—</span>
              <span className="text-[#70706B]">{article.authorRole}</span>
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-[#4A4A46]">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E5E0] hover:border-[#0B0B0A] hover:text-[#0B0B0A] transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#3F6212]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E5E0] hover:border-[#0B0B0A] hover:text-[#0B0B0A] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </a>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        <div className="my-8 lg:my-10 max-w-5xl">
          <EditorialImage
            src={article.featuredImageUrl}
            alt={article.imageAlt || article.title}
            aspectClass="aspect-[16/9]"
            caption={article.imageCaption}
            priority
          />
        </div>

        {/* Reading Grid: Main Prose + Sticky Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8">
            <ArticleContentRenderer content={article.content} showInlineAd />

            {/* Labels */}
            {article.labels.length > 0 && (
              <div className="mt-10 pt-6 border-t border-[#E5E5E0] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#70706B]">
                <span className="font-semibold text-[#0B0B0A]">Topics:</span>
                {article.labels.map((label) => (
                  <Link
                    key={label.id}
                    to={`/search?q=${encodeURIComponent(label.name)}`}
                    className="hover:text-[#3F6212] underline underline-offset-4 decoration-[#E5E5E0] hover:decoration-[#84CC16] transition-colors"
                  >
                    {label.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Below Article Advertisement Placements */}
            <div className="mt-10 space-y-6">
              <AdsterraNativeBanner />
              <AdSlotBanner placementKey="below_article" />
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8">
            <AdsterraBanner320x50 />
            <AdSlotBanner placementKey="sidebar" />

            {relatedArticles.length > 0 && (
              <div className="border-t border-[#0B0B0A] pt-5">
                <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] mb-2">
                  Related Reading
                </h2>
                <div>
                  {relatedArticles.map((rel, i) => (
                    <ArticleCard key={rel.id} article={rel} variant="compact" indexNumber={i + 1} />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}
