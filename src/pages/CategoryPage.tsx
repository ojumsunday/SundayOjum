import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { AdsterraBanner320x50 } from '../components/ads/AdsterraBanner320x50';
import { AdsterraNativeBanner } from '../components/ads/AdsterraNativeBanner';
import { AdSlotBanner } from '../components/AdSlotBanner';
import { ArticleCard } from '../components/ArticleCard';
import { useCms } from '../context/CmsContext';
import { capitalize, formatDeadline, sanitizeHref } from '../lib/format';
import { useSeoMeta } from '../lib/seo';
import type { JobListing, OpportunityListing } from '../types/cms';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, publishedArticles, publishedJobs, publishedOpportunities } = useCms();

  const category = categories.find((c) => c.slug === slug);
  const isJobsPage = slug === 'jobs-and-careers';
  const isOpportunitiesPage = slug === 'opportunities';

  const [selectedLabel, setSelectedLabel] = useState<string>('all');
  const [jobModeFilter, setJobModeFilter] = useState<string>('all');
  const [oppTypeFilter, setOppTypeFilter] = useState<string>('all');

  const activeRoleSlug = searchParams.get('role');
  const activeOppSlug = searchParams.get('item');

  const activeJob: JobListing | undefined = isJobsPage
    ? publishedJobs.find((j) => j.slug === activeRoleSlug)
    : undefined;
  const activeOpp: OpportunityListing | undefined = isOpportunitiesPage
    ? publishedOpportunities.find((o) => o.slug === activeOppSlug)
    : undefined;

  useSeoMeta({
    title: category ? category.name : 'Category Archive',
    description:
      category?.description ||
      'Browse curated journalism, jobs, and opportunities on SUNDAY OJUM.',
    canonicalPath: `/category/${slug || ''}`,
  });

  const categoryArticles = useMemo(
    () => publishedArticles.filter((a) => a.category?.slug === slug),
    [publishedArticles, slug]
  );

  const availableLabels = useMemo(() => {
    const map = new Map<string, string>();
    categoryArticles.forEach((art) => {
      art.labels.forEach((lbl) => map.set(lbl.slug, lbl.name));
    });
    return Array.from(map.entries());
  }, [categoryArticles]);

  const filteredArticles = useMemo(() => {
    if (selectedLabel === 'all') return categoryArticles;
    return categoryArticles.filter((a) => a.labels.some((l) => l.slug === selectedLabel));
  }, [categoryArticles, selectedLabel]);

  const filteredJobs = useMemo(() => {
    if (jobModeFilter === 'all') return publishedJobs;
    return publishedJobs.filter((j) => j.workMode === jobModeFilter);
  }, [publishedJobs, jobModeFilter]);

  const filteredOpps = useMemo(() => {
    if (oppTypeFilter === 'all') return publishedOpportunities;
    return publishedOpportunities.filter((o) => o.opportunityType === oppTypeFilter);
  }, [publishedOpportunities, oppTypeFilter]);

  if (!category) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0B0B0A]">Section not found</h1>
        <p className="mt-3 text-sm text-[#4A4A46]">
          The category you requested does not exist. Explore our homepage for all active sections.
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-5 py-2.5 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
        >
          Return Home
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      {/* Category Header */}
      <header className="pb-8 border-b border-[#0B0B0A]">
        <div className="text-xs text-[#70706B] mb-3">
          <Link to="/" className="hover:text-[#0B0B0A]">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-[#0B0B0A] font-medium">{category.name}</span>
        </div>
        <h1 className="font-serif text-[clamp(2.1rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#0B0B0A]">
          {category.name}
        </h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#4A4A46] max-w-2xl leading-relaxed">
          {category.description}
        </p>
      </header>

      {/* Jobs & Careers Board */}
      {isJobsPage && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F7F4] border border-[#E5E5E0] w-fit mb-6">
              {['all', 'Remote', 'Hybrid', 'On-site'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setJobModeFilter(mode)}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    jobModeFilter === mode
                      ? 'bg-white text-[#0B0B0A] font-semibold shadow-sm'
                      : 'text-[#4A4A46] hover:text-[#0B0B0A]'
                  }`}
                >
                  {mode === 'all' ? 'All Roles' : mode}
                </button>
              ))}
            </div>

            {filteredJobs.length === 0 ? (
              <p className="py-12 text-sm text-[#70706B] border-t border-[#E5E5E0]">
                No roles match the selected filter right now.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
                {filteredJobs.map((job, idx) => (
                  <div key={job.id}>
                    <div className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
                          <span className="font-semibold text-[#0B0B0A]">{job.company}</span>
                          <span aria-hidden="true">·</span>
                          <span>{job.location}</span>
                          <span aria-hidden="true">·</span>
                          <span>{job.workMode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{job.employmentType}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSearchParams({ role: job.slug })}
                          className="text-left mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors"
                        >
                          {job.title}
                        </button>
                        <p className="mt-2 text-sm text-[#4A4A46] leading-relaxed max-w-2xl">
                          {job.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 text-xs text-[#70706B] tabular-nums">
                          {job.salaryRange && <span>{job.salaryRange}</span>}
                          <span>Deadline: {formatDeadline(job.deadline)}</span>
                          {job.isSample && <span>Sample listing</span>}
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0 pt-1">
                        <button
                          type="button"
                          onClick={() => setSearchParams({ role: job.slug })}
                          className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] underline underline-offset-4 decoration-[#84CC16] whitespace-nowrap"
                        >
                          View details
                        </button>
                        <a
                          href={sanitizeHref(job.applyUrl)}
                          target={job.applyUrl.startsWith('http') ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors whitespace-nowrap"
                        >
                          Apply <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    {idx === 1 && (
                      <div className="py-4 border-t border-[#E5E5E0]">
                        <AdSlotBanner placementKey="between_jobs" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10">
              <AdsterraNativeBanner />
            </div>

            {categoryArticles.length > 0 && (
              <div className="mt-14">
                <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A] pb-3 border-b border-[#0B0B0A]">
                  Career Guidance & Reporting
                </h2>
                <div>
                  {categoryArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} variant="row" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <AdsterraBanner320x50 />
            <AdSlotBanner placementKey="sidebar" />
            <div className="p-6 bg-[#F7F7F4] border border-[#E5E5E0]">
              <h3 className="font-serif text-lg font-semibold text-[#0B0B0A]">
                Hiring top talent?
              </h3>
              <p className="mt-2 text-sm text-[#4A4A46] leading-relaxed">
                Feature your engineering, product, or leadership roles in front of SUNDAY OJUM readers.
              </p>
              <Link
                to="/contact?type=advertising"
                className="inline-block mt-4 text-xs font-semibold text-[#3F6212] underline underline-offset-4 decoration-[#84CC16]"
              >
                Submit a role inquiry →
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Opportunities Board (Scholarships, Grants, Fellowships) */}
      {isOpportunitiesPage && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F7F4] border border-[#E5E5E0] w-fit mb-6">
              {['all', 'scholarship', 'grant', 'fellowship', 'accelerator'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOppTypeFilter(t)}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    oppTypeFilter === t
                      ? 'bg-white text-[#0B0B0A] font-semibold shadow-sm'
                      : 'text-[#4A4A46] hover:text-[#0B0B0A]'
                  }`}
                >
                  {t === 'all' ? 'All Opportunities' : `${capitalize(t)}s`}
                </button>
              ))}
            </div>

            {filteredOpps.length === 0 ? (
              <p className="py-12 text-sm text-[#70706B] border-t border-[#E5E5E0]">
                No opportunities found under this filter.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
                {filteredOpps.map((opp) => (
                  <div key={opp.id} className="py-6">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
                      <span className="font-semibold text-[#3F6212]">
                        {capitalize(opp.opportunityType)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.location}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ item: opp.slug })}
                      className="text-left mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#0B0B0A] hover:text-[#3F6212] transition-colors"
                    >
                      {opp.title}
                    </button>
                    <p className="mt-2 text-sm text-[#4A4A46] leading-relaxed max-w-2xl">
                      {opp.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="text-xs text-[#70706B] tabular-nums space-x-3">
                        {opp.fundingAmount && (
                          <span className="font-medium text-[#0B0B0A]">{opp.fundingAmount}</span>
                        )}
                        <span>Deadline: {formatDeadline(opp.deadline)}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setSearchParams({ item: opp.slug })}
                          className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] underline underline-offset-4 decoration-[#84CC16]"
                        >
                          Eligibility & details
                        </button>
                        <a
                          href={sanitizeHref(opp.applyUrl)}
                          target={opp.applyUrl.startsWith('http') ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors"
                        >
                          Apply <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10">
              <AdsterraNativeBanner />
            </div>

            {categoryArticles.length > 0 && (
              <div className="mt-14">
                <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A] pb-3 border-b border-[#0B0B0A]">
                  Application Guides & Essays
                </h2>
                <div>
                  {categoryArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} variant="row" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <AdsterraBanner320x50 />
            <AdSlotBanner placementKey="sidebar" />
          </aside>
        </div>
      )}

      {/* Standard Editorial Article Category */}
      {!isJobsPage && !isOpportunitiesPage && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            {availableLabels.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setSelectedLabel('all')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedLabel === 'all'
                      ? 'bg-[#0B0B0A] text-white'
                      : 'bg-[#F7F7F4] text-[#4A4A46] hover:text-[#0B0B0A]'
                  }`}
                >
                  All Topics
                </button>
                {availableLabels.map(([lSlug, lName]) => (
                  <button
                    key={lSlug}
                    type="button"
                    onClick={() => setSelectedLabel(lSlug)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selectedLabel === lSlug
                        ? 'bg-[#0B0B0A] text-white'
                        : 'bg-[#F7F7F4] text-[#4A4A46] hover:text-[#0B0B0A]'
                    }`}
                  >
                    {lName}
                  </button>
                ))}
              </div>
            )}

            {filteredArticles.length === 0 ? (
              <div className="py-16">
                <p className="font-serif text-xl text-[#0B0B0A]">
                  No published stories in {category.name} yet.
                </p>
                <p className="mt-2 text-sm text-[#70706B]">
                  Publish a story under this section from the administration dashboard.
                </p>
              </div>
            ) : (
              <div>
                {filteredArticles.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="row" />
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <AdSlotBanner placementKey="sidebar" />
            <div className="border-t border-[#0B0B0A] pt-5">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] mb-3">
                More Sections
              </h3>
              <ul className="divide-y divide-[#E5E5E0] text-sm">
                {categories
                  .filter((c) => c.slug !== slug)
                  .map((c) => (
                    <li key={c.id}>
                      <Link
                        to={`/category/${c.slug}`}
                        className="py-2.5 block text-[#2A2A27] hover:text-[#3F6212] transition-colors"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* Job Details Modal */}
      {activeJob && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSearchParams({})}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeJob.title}
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#0B0B0A]"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E5E0]">
              <div>
                <p className="text-xs font-semibold text-[#3F6212]">
                  {activeJob.company} · {activeJob.location} · {activeJob.workMode}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#0B0B0A]">
                  {activeJob.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSearchParams({})}
                className="p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-5 space-y-5 text-sm text-[#2A2A27] leading-relaxed">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#4A4A46] tabular-nums">
                <span>Type: {activeJob.employmentType}</span>
                {activeJob.salaryRange && <span>Compensation: {activeJob.salaryRange}</span>}
                <span>Deadline: {formatDeadline(activeJob.deadline)}</span>
              </div>
              <p>{activeJob.description || activeJob.summary}</p>
              {activeJob.requirements && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B0B0A] mb-2">
                    Key Requirements
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 marker:text-[#84CC16]">
                    {activeJob.requirements
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean)
                      .map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="pt-4 border-t border-[#E5E5E0] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="px-4 py-2 text-xs font-medium text-[#4A4A46] hover:text-[#0B0B0A]"
              >
                Close
              </button>
              <a
                href={sanitizeHref(activeJob.applyUrl)}
                target={activeJob.applyUrl.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
              >
                Proceed to Application <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Opportunity Details Modal */}
      {activeOpp && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSearchParams({})}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeOpp.title}
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#0B0B0A]"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E5E0]">
              <div>
                <p className="text-xs font-semibold text-[#3F6212]">
                  {capitalize(activeOpp.opportunityType)} · {activeOpp.organization} · {activeOpp.location}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#0B0B0A]">
                  {activeOpp.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSearchParams({})}
                className="p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-5 space-y-5 text-sm text-[#2A2A27] leading-relaxed">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#4A4A46] tabular-nums">
                {activeOpp.fundingAmount && <span>Support: {activeOpp.fundingAmount}</span>}
                <span>Deadline: {formatDeadline(activeOpp.deadline)}</span>
              </div>
              <p>{activeOpp.description || activeOpp.summary}</p>
              {activeOpp.eligibility && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B0B0A] mb-2">
                    Eligibility
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 marker:text-[#84CC16]">
                    {activeOpp.eligibility
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean)
                      .map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="pt-4 border-t border-[#E5E5E0] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="px-4 py-2 text-xs font-medium text-[#4A4A46] hover:text-[#0B0B0A]"
              >
                Close
              </button>
              <a
                href={sanitizeHref(activeOpp.applyUrl)}
                target={activeOpp.applyUrl.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
              >
                Official Application <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
