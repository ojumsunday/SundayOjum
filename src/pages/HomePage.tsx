import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AdsterraBanner320x50 } from '../components/ads/AdsterraBanner320x50';
import { AdSlotBanner } from '../components/AdSlotBanner';
import { ArticleCard } from '../components/ArticleCard';
import { useCms } from '../context/CmsContext';
import { capitalize, formatDeadline, sanitizeHref } from '../lib/format';
import { useSeoMeta } from '../lib/seo';

export function HomePage() {
  const {
    categories,
    publishedArticles,
    publishedJobs,
    publishedOpportunities,
    loading,
  } = useCms();

  useSeoMeta({
    title: 'SUNDAY OJUM — Ideas. Innovation. Opportunities.',
    description:
      'Independent digital publication covering technology, artificial intelligence, entrepreneurship, investment, businesses, jobs, and career opportunities.',
    canonicalPath: '/',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'SUNDAY OJUM',
      alternateName: 'Ideas. Innovation. Opportunities.',
      url: typeof window !== 'undefined' ? window.location.origin : 'https://sundayojum.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${
          typeof window !== 'undefined' ? window.location.origin : 'https://sundayojum.com'
        }/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  });

  const leadArticle =
    publishedArticles.find((a) => a.isFeatured) || publishedArticles[0];
  const secondaryFeatures = publishedArticles
    .filter((a) => a.id !== leadArticle?.id)
    .slice(0, 3);
  const trendingArticles = [...publishedArticles]
    .sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || b.viewsCount - a.viewsCount)
    .slice(0, 5);

  const latestArticles = publishedArticles.slice(0, 6);
  const featuredJobs = publishedJobs.filter((j) => j.isFeatured).slice(0, 4);
  const jobsToDisplay = featuredJobs.length ? featuredJobs : publishedJobs.slice(0, 4);

  const featuredOpps = publishedOpportunities.filter((o) => o.isFeatured).slice(0, 3);
  const oppsToDisplay = featuredOpps.length ? featuredOpps : publishedOpportunities.slice(0, 3);

  const editorialCategories = categories.filter(
    (c) => c.slug !== 'jobs-and-careers' && c.slug !== 'opportunities'
  );

  const hasSampleContent = publishedArticles.some((a) => a.isSample);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-8 w-64 bg-[#F7F7F4] mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 aspect-[16/9] bg-[#F7F7F4]" />
          <div className="lg:col-span-4 space-y-5">
            <div className="h-24 bg-[#F7F7F4]" />
            <div className="h-24 bg-[#F7F7F4]" />
            <div className="h-24 bg-[#F7F7F4]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Masthead ribbon — editorial tagline and section cue */}
      <div className="py-5 border-b border-[#0B0B0A] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-[0.04em] text-[#4A4A46]">
          <span className="font-semibold text-[#0B0B0A]">Ideas. Innovation. Opportunities.</span>
          <span aria-hidden="true" className="mx-2 text-[#B5B5AD]">·</span>
          <span>Independent coverage of technology, business, capital & careers</span>
        </p>
        {hasSampleContent && (
          <a
            href="/admin"
            className="text-xs text-[#70706B] hover:text-[#0B0B0A] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 decoration-[#84CC16]"
          >
            Preview sample edition · Manage in Admin
          </a>
        )}
      </div>

      {/* Tier 1 & Tier 2: Lead Story + Side Features / Trending */}
      {leadArticle ? (
        <section className="py-10 lg:py-12 border-b border-[#E5E5E0]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <ArticleCard article={leadArticle} variant="lead" />
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-[#E5E5E0] lg:pl-8">
              <div className="flex items-baseline justify-between pb-3 border-b border-[#0B0B0A]">
                <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                  Trending Now
                </h2>
                <Link
                  to="/search"
                  className="text-xs text-[#70706B] hover:text-[#0B0B0A] transition-colors"
                >
                  Browse archive
                </Link>
              </div>
              <div>
                {trendingArticles.map((art, i) => (
                  <ArticleCard key={art.id} article={art} variant="compact" indexNumber={i + 1} />
                ))}
              </div>
            </div>
          </div>

          {secondaryFeatures.length > 0 && (
            <div className="mt-12 pt-10 border-t border-[#E5E5E0] grid grid-cols-1 md:grid-cols-3 gap-8">
              {secondaryFeatures.map((art) => (
                <ArticleCard key={art.id} article={art} variant="feature" />
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="py-20 text-center border-b border-[#E5E5E0]">
          <h1 className="font-serif text-3xl font-semibold text-[#0B0B0A]">
            No published articles yet
          </h1>
          <p className="mt-3 text-sm text-[#4A4A46] max-w-md mx-auto">
            Sign in to the administration dashboard to draft, schedule, and publish your first story.
          </p>
          <a
            href="/admin"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-sm font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors"
          >
            Open Admin Dashboard
            <ArrowRight className="w-4 h-4" />
          </a>
        </section>
      )}

      {/* Configurable Homepage Mid-Section Advertisement + Responsive 320x50 Banner */}
      <div className="py-8 space-y-6">
        <AdsterraBanner320x50 />
        <AdSlotBanner placementKey="home_between_sections" />
      </div>

      {/* Latest Publications */}
      {latestArticles.length > 0 && (
        <section className="py-8 lg:py-10 border-t border-[#0B0B0A]">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0B0B0A]">
                Latest Publications
              </h2>
              <p className="mt-1 text-sm text-[#70706B]">
                Recent reporting, briefings, and long-form essays across our desks.
              </p>
            </div>
            <Link
              to="/search"
              className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8">
              {latestArticles.slice(0, 4).map((article) => (
                <ArticleCard key={article.id} article={article} variant="row" />
              ))}
            </div>
            <aside className="lg:col-span-4 space-y-8 pt-2">
              <AdSlotBanner placementKey="sidebar" />

              <div className="border-t border-[#0B0B0A] pt-5">
                <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] mb-3">
                  Editorial Focus
                </h3>
                <ul className="divide-y divide-[#E5E5E0] text-sm">
                  {editorialCategories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`/category/${cat.slug}`}
                        className="py-3 flex items-center justify-between gap-4 group"
                      >
                        <span className="font-medium text-[#0B0B0A] group-hover:text-[#3F6212] transition-colors">
                          {cat.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#70706B] group-hover:text-[#3F6212] group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Featured Jobs & Careers */}
      <section className="py-12 border-t border-[#0B0B0A]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3F6212] mb-1.5">
              Jobs & Careers
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0B0B0A]">
              Featured Job Opportunities
            </h2>
          </div>
          <Link
            to="/category/jobs-and-careers"
            className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            All open roles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {jobsToDisplay.length > 0 ? (
          <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
            {jobsToDisplay.slice(0, 2).map((job) => (
              <div
                key={job.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-6 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
                    <span className="font-semibold text-[#0B0B0A]">{job.company}</span>
                    <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                    <span>{job.workMode}</span>
                  </div>
                  <Link
                    to={`/category/jobs-and-careers?role=${encodeURIComponent(job.slug)}`}
                    className="block mt-1 font-serif text-xl font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors"
                  >
                    {job.title}
                  </Link>
                </div>
                <div className="md:col-span-4 text-sm text-[#4A4A46] tabular-nums">
                  <span>{job.salaryRange || job.employmentType}</span>
                  <span className="block text-xs text-[#70706B] mt-0.5">
                    Deadline: {formatDeadline(job.deadline)}
                  </span>
                </div>
                <div className="md:col-span-2 md:text-right">
                  <a
                    href={sanitizeHref(job.applyUrl)}
                    target={job.applyUrl.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] underline underline-offset-4 decoration-[#84CC16] whitespace-nowrap"
                  >
                    Apply <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}

            {/* Configurable Between-Jobs Ad Placement */}
            <div className="py-5">
              <AdSlotBanner placementKey="between_jobs" />
            </div>

            {jobsToDisplay.slice(2, 4).map((job) => (
              <div
                key={job.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-6 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
                    <span className="font-semibold text-[#0B0B0A]">{job.company}</span>
                    <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                    <span>{job.workMode}</span>
                  </div>
                  <Link
                    to={`/category/jobs-and-careers?role=${encodeURIComponent(job.slug)}`}
                    className="block mt-1 font-serif text-xl font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors"
                  >
                    {job.title}
                  </Link>
                </div>
                <div className="md:col-span-4 text-sm text-[#4A4A46] tabular-nums">
                  <span>{job.salaryRange || job.employmentType}</span>
                  <span className="block text-xs text-[#70706B] mt-0.5">
                    Deadline: {formatDeadline(job.deadline)}
                  </span>
                </div>
                <div className="md:col-span-2 md:text-right">
                  <a
                    href={sanitizeHref(job.applyUrl)}
                    target={job.applyUrl.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] underline underline-offset-4 decoration-[#84CC16] whitespace-nowrap"
                  >
                    Apply <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#70706B]">New roles will appear here as they are published.</p>
        )}
      </section>

      {/* Featured Scholarships, Grants & Fellowships */}
      <section className="py-12 border-t border-[#0B0B0A]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3F6212] mb-1.5">
              Opportunities
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0B0B0A]">
              Scholarships, Grants & Fellowships
            </h2>
          </div>
          <Link
            to="/category/opportunities"
            className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            Explore opportunities <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {oppsToDisplay.map((opp) => (
            <article
              key={opp.id}
              className="flex flex-col border-t border-[#E5E5E0] pt-5"
            >
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
                <span className="font-semibold text-[#3F6212]">
                  {capitalize(opp.opportunityType)}
                </span>
                <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                <span>{opp.location}</span>
              </div>
              <Link
                to={`/category/opportunities?item=${encodeURIComponent(opp.slug)}`}
                className="block mt-2 font-serif text-xl font-semibold leading-[1.28] text-[#0B0B0A] hover:text-[#3F6212] transition-colors"
              >
                {opp.title}
              </Link>
              <p className="mt-1.5 text-xs font-medium text-[#4A4A46]">{opp.organization}</p>
              <p className="mt-3 text-sm text-[#4A4A46] leading-relaxed flex-1 line-clamp-3">
                {opp.summary}
              </p>
              <div className="mt-5 pt-4 border-t border-[#E5E5E0] flex items-center justify-between gap-3 text-xs tabular-nums">
                <span className="text-[#70706B]">
                  {opp.fundingAmount || `Due ${formatDeadline(opp.deadline)}`}
                </span>
                <Link
                  to={`/category/opportunities?item=${encodeURIComponent(opp.slug)}`}
                  className="font-semibold text-[#0B0B0A] hover:text-[#3F6212] whitespace-nowrap"
                >
                  Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Subtle Editorial Callout for Sponsorship / Submissions */}
      <section className="my-8 bg-[#0B0B0A] text-white px-6 sm:px-10 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8">
          <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#A3E635] mb-2">
            Work with SUNDAY OJUM
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight tracking-[-0.02em]">
            Reach founders, engineers, investors, and ambitious talent.
          </h2>
          <p className="mt-3 text-sm text-[#D6D6D0] max-w-xl leading-relaxed">
            Partner with our editorial team on sponsorships, native placements, job listings, or
            contribute analysis to our publication desks.
          </p>
        </div>
        <div className="md:col-span-4 flex flex-wrap md:justify-end gap-3">
          <Link
            to="/advertise"
            className="px-5 py-2.5 text-xs font-semibold bg-[#A3E635] text-[#0B0B0A] hover:bg-[#BEF264] transition-colors whitespace-nowrap"
          >
            Advertise With Us
          </Link>
          <Link
            to="/contact"
            className="px-5 py-2.5 text-xs font-semibold border border-[#52524E] text-white hover:border-white transition-colors whitespace-nowrap"
          >
            Contact Editorial
          </Link>
        </div>
      </section>
    </main>
  );
}
