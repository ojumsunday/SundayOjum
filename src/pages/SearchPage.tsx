import { useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { useCms } from '../context/CmsContext';
import { capitalize, formatDeadline, sanitizeHref } from '../lib/format';
import { useSeoMeta } from '../lib/seo';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [tab, setTab] = useState<'all' | 'articles' | 'jobs' | 'opportunities'>('all');

  const { publishedArticles, publishedJobs, publishedOpportunities } = useCms();

  const query = (searchParams.get('q') || '').trim().toLowerCase();

  useSeoMeta({
    title: query ? `Search: ${query}` : 'Search Archive',
    description:
      'Search articles, technology reporting, entrepreneurship guides, job announcements, and global opportunities on SUNDAY OJUM.',
    canonicalPath: '/search',
    noIndex: Boolean(query),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    setSearchParams(cleaned ? { q: cleaned } : {});
  };

  const matchedArticles = useMemo(() => {
    if (!query) return publishedArticles;
    return publishedArticles.filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.excerpt.toLowerCase().includes(query) ||
        a.content.toLowerCase().includes(query) ||
        a.category?.name.toLowerCase().includes(query) ||
        a.labels.some((l) => l.name.toLowerCase().includes(query))
    );
  }, [publishedArticles, query]);

  const matchedJobs = useMemo(() => {
    if (!query) return publishedJobs;
    return publishedJobs.filter(
      (j) =>
        j.title.toLowerCase().includes(query) ||
        j.company.toLowerCase().includes(query) ||
        j.location.toLowerCase().includes(query) ||
        j.summary.toLowerCase().includes(query)
    );
  }, [publishedJobs, query]);

  const matchedOpps = useMemo(() => {
    if (!query) return publishedOpportunities;
    return publishedOpportunities.filter(
      (o) =>
        o.title.toLowerCase().includes(query) ||
        o.organization.toLowerCase().includes(query) ||
        o.opportunityType.toLowerCase().includes(query) ||
        o.summary.toLowerCase().includes(query)
    );
  }, [publishedOpportunities, query]);

  const totalCount = matchedArticles.length + matchedJobs.length + matchedOpps.length;

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <header className="pb-8 border-b border-[#0B0B0A]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#0B0B0A]">
          Search SUNDAY OJUM
        </h1>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#70706B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search articles, AI, venture capital, jobs, scholarships..."
              className="w-full pl-11 pr-4 py-3 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] placeholder:text-[#70706B] focus:outline-none focus:border-[#0B0B0A]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors whitespace-nowrap"
          >
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F7F4] border border-[#E5E5E0]">
            {[
              { id: 'all', label: `All (${totalCount})` },
              { id: 'articles', label: `Articles (${matchedArticles.length})` },
              { id: 'jobs', label: `Jobs (${matchedJobs.length})` },
              { id: 'opportunities', label: `Opportunities (${matchedOpps.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  tab === item.id
                    ? 'bg-white text-[#0B0B0A] font-semibold shadow-sm'
                    : 'text-[#4A4A46] hover:text-[#0B0B0A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {query && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setSearchParams({});
              }}
              className="text-xs text-[#70706B] hover:text-[#0B0B0A] underline underline-offset-4"
            >
              Clear query
            </button>
          )}
        </div>
      </header>

      <div className="mt-8 space-y-12">
        {(tab === 'all' || tab === 'articles') && matchedArticles.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] pb-3 border-b border-[#E5E5E0]">
              Articles
            </h2>
            <div>
              {matchedArticles.map((art) => (
                <ArticleCard key={art.id} article={art} variant="row" />
              ))}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'jobs') && matchedJobs.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] pb-3 border-b border-[#E5E5E0]">
              Jobs & Careers
            </h2>
            <div className="divide-y divide-[#E5E5E0] border-b border-[#E5E5E0]">
              {matchedJobs.map((job) => (
                <div key={job.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#70706B]">
                      {job.company} · {job.location} · {job.workMode}
                    </p>
                    <Link
                      to={`/category/jobs-and-careers?role=${encodeURIComponent(job.slug)}`}
                      className="font-serif text-lg font-semibold text-[#0B0B0A] hover:text-[#3F6212]"
                    >
                      {job.title}
                    </Link>
                  </div>
                  <a
                    href={sanitizeHref(job.applyUrl)}
                    target={job.applyUrl.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] whitespace-nowrap"
                  >
                    Apply <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'opportunities') && matchedOpps.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A] pb-3 border-b border-[#E5E5E0]">
              Opportunities
            </h2>
            <div className="divide-y divide-[#E5E5E0] border-b border-[#E5E5E0]">
              {matchedOpps.map((opp) => (
                <div key={opp.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#70706B]">
                      {capitalize(opp.opportunityType)} · {opp.organization} · Due {formatDeadline(opp.deadline)}
                    </p>
                    <Link
                      to={`/category/opportunities?item=${encodeURIComponent(opp.slug)}`}
                      className="font-serif text-lg font-semibold text-[#0B0B0A] hover:text-[#3F6212]"
                    >
                      {opp.title}
                    </Link>
                  </div>
                  <Link
                    to={`/category/opportunities?item=${encodeURIComponent(opp.slug)}`}
                    className="text-xs font-semibold text-[#0B0B0A] hover:text-[#3F6212] whitespace-nowrap"
                  >
                    Details →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {totalCount === 0 && (
          <div className="py-14 text-center">
            <p className="font-serif text-2xl text-[#0B0B0A]">No results found</p>
            <p className="mt-2 text-sm text-[#70706B]">
              Try a broader keyword such as "AI", "investment", "remote", or "fellowship".
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
