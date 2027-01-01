import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Database,
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AdsManager } from '../components/admin/AdsManager';
import { ArticleEditor } from '../components/admin/ArticleEditor';
import { JobsManager } from '../components/admin/JobsManager';
import { OpportunitiesManager } from '../components/admin/OpportunitiesManager';
import { SeoTab, SupabaseSetupTab } from '../components/admin/SeoSetupTab';
import { useCms } from '../context/CmsContext';
import { capitalize, formatDate } from '../lib/format';
import { useSeoMeta } from '../lib/seo';
import type { Article, ArticleStatus } from '../types/cms';
import { AdminLoginPage } from './AdminLoginPage';

type AdminTab =
  | 'overview'
  | 'articles'
  | 'jobs'
  | 'opportunities'
  | 'ads'
  | 'seo'
  | 'inbox'
  | 'setup';

export function AdminDashboardPage() {
  const {
    adminUser,
    isSupabaseConnected,
    allArticles,
    publishedArticles,
    allJobs,
    allOpportunities,
    adSlots,
    messages,
    deleteArticle,
    deleteMessage,
    signOutAdmin,
    notify,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null | undefined>(undefined);
  const [articleFilter, setArticleFilter] = useState<'all' | ArticleStatus>('all');
  const [articleSearch, setArticleSearch] = useState('');

  useSeoMeta({
    title: 'Admin Dashboard',
    description: 'Private publishing and administration workspace for SUNDAY OJUM.',
    noIndex: true,
  });

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return allArticles.filter((a) => {
      if (articleFilter !== 'all' && a.status !== articleFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !(a.category?.name || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allArticles, articleFilter, articleSearch]);

  if (!adminUser) {
    return <AdminLoginPage />;
  }

  const draftCount = allArticles.filter((a) => a.status === 'draft').length;
  const scheduledCount = allArticles.filter((a) => a.status === 'scheduled').length;
  const enabledAdsCount = adSlots.filter((s) => s.enabled).length;

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'articles', label: 'Articles', icon: FileText, count: allArticles.length },
    { id: 'jobs', label: 'Jobs & Careers', icon: Briefcase, count: allJobs.length },
    { id: 'opportunities', label: 'Opportunities', icon: Award, count: allOpportunities.length },
    { id: 'ads', label: 'Advertisements', icon: Megaphone, count: enabledAdsCount },
    { id: 'seo', label: 'SEO & Sitemap', icon: Globe },
    { id: 'inbox', label: 'Inbox', icon: Mail, count: messages.length },
    { id: 'setup', label: 'Supabase Setup', icon: Database },
  ];

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteArticle(id);
      notify('Article deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete article.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0B0B0A] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-[#262623] flex items-center justify-between">
          <div>
            <p className="font-serif text-lg font-bold tracking-[-0.02em]">SUNDAY OJUM</p>
            <p className="text-[11px] text-[#A3E635] mt-0.5">Publishing Console</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#A3A39E] hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setEditingArticle(undefined);
                  setSidebarOpen(false);
                }}
                className={`w-full px-3 py-2.5 flex items-center justify-between text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#A3E635] text-[#0B0B0A] font-semibold'
                    : 'text-[#D6D6D0] hover:bg-[#1C1C19] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className={`tabular-nums text-[11px] ${active ? 'text-[#0B0B0A]' : 'text-[#8F8F89]'}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#262623] space-y-3 text-xs">
          <div className="min-w-0">
            <p className="font-semibold text-white truncate">{adminUser.fullName}</p>
            <p className="text-[#8F8F89] truncate">{adminUser.email}</p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#262623]">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#A3E635] hover:underline"
            >
              View Site <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1 text-[#D6D6D0] hover:text-white"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E5E5E0] px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-[#0B0B0A]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold text-[#0B0B0A] capitalize truncate">
              {tab === 'seo' ? 'SEO & Sitemap' : tab === 'setup' ? 'Supabase Setup' : tab}
            </span>
            <span className="text-[#E5E5E0] hidden sm:inline">|</span>
            <span className="text-xs text-[#70706B] hidden sm:inline truncate">
              {isSupabaseConnected ? 'Supabase Live' : 'Local Preview Storage'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setTab('articles');
              setEditingArticle(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> New Article
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full">
          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#0B0B0A]">
                  Editorial Overview
                </h1>
                <p className="text-sm text-[#70706B] mt-1">
                  Manage publications, scheduling, career listings, opportunities, and Adsterra placements.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Published Articles', value: publishedArticles.length },
                  { label: 'Drafts', value: draftCount },
                  { label: 'Scheduled Queue', value: scheduledCount },
                  { label: 'Active Ad Slots', value: `${enabledAdsCount} / ${adSlots.length}` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-[#E5E5E0] p-5">
                    <p className="text-xs text-[#70706B]">{stat.label}</p>
                    <p className="mt-2 font-serif text-3xl font-semibold text-[#0B0B0A] tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E5E5E0] p-6">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E0] mb-3">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B0B0A]">
                      Recent Articles
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('articles')}
                      className="text-xs text-[#3F6212] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E5E0]">
                    {allArticles.slice(0, 5).map((art) => (
                      <div key={art.id} className="py-3 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setTab('articles');
                              setEditingArticle(art);
                            }}
                            className="text-left text-sm font-semibold text-[#0B0B0A] hover:text-[#3F6212] line-clamp-1"
                          >
                            {art.title}
                          </button>
                          <p className="text-xs text-[#70706B] mt-0.5">
                            {art.category?.name} · {capitalize(art.status)} · {formatDate(art.updatedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E0] p-6 space-y-4">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B0B0A] pb-3 border-b border-[#E5E5E0]">
                    Quick Actions
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('articles');
                        setEditingArticle(null);
                      }}
                      className="p-4 text-left border border-[#E5E5E0] bg-[#F7F7F4] hover:border-[#0B0B0A] transition-colors"
                    >
                      Write & Schedule Article →
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('jobs')}
                      className="p-4 text-left border border-[#E5E5E0] bg-[#F7F7F4] hover:border-[#0B0B0A] transition-colors"
                    >
                      Post Job Announcement →
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('opportunities')}
                      className="p-4 text-left border border-[#E5E5E0] bg-[#F7F7F4] hover:border-[#0B0B0A] transition-colors"
                    >
                      Add Scholarship / Grant →
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('ads')}
                      className="p-4 text-left border border-[#E5E5E0] bg-[#F7F7F4] hover:border-[#0B0B0A] transition-colors"
                    >
                      Configure Adsterra Codes →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Articles List / Editor */}
          {tab === 'articles' && (
            editingArticle !== undefined ? (
              <ArticleEditor
                article={editingArticle}
                onClose={() => setEditingArticle(undefined)}
                onSaved={() => setEditingArticle(undefined)}
              />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">Articles</h2>
                    <p className="text-sm text-[#70706B] mt-0.5">
                      Draft, publish, schedule, and optimise stories for search engines.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212]"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Article
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E5E0]">
                    {(['all', 'published', 'draft', 'scheduled'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setArticleFilter(status)}
                        className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                          articleFilter === status
                            ? 'bg-[#0B0B0A] text-white'
                            : 'text-[#4A4A46] hover:text-[#0B0B0A]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                    placeholder="Filter by headline or category..."
                    className="w-full sm:w-64 px-3 py-2 text-xs bg-white border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                  />
                </div>

                <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E5E0] text-xs font-semibold text-[#70706B]">
                        <th className="py-3 px-4">Headline</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E0]">
                      {filteredArticles.map((art) => (
                        <tr key={art.id} className="hover:bg-[#F7F7F4]/60">
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-semibold text-[#0B0B0A] line-clamp-1">{art.title}</p>
                            <p className="text-xs text-[#70706B] truncate">
                              /article/{art.slug} {art.isSample ? '· Sample' : ''}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#4A4A46] whitespace-nowrap">
                            {art.category?.name || '—'}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-[#3F6212] capitalize whitespace-nowrap">
                            {art.status}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#70706B] tabular-nums whitespace-nowrap">
                            {formatDate(art.scheduledFor || art.publishedAt || art.updatedAt)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                            {art.status === 'published' && (
                              <Link
                                to={`/article/${art.slug}`}
                                target="_blank"
                                aria-label="View live article"
                                className="inline-block p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingArticle(art)}
                              aria-label="Edit article"
                              className="p-1.5 text-[#4A4A46] hover:text-[#0B0B0A]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteArticle(art.id)}
                              aria-label="Delete article"
                              className="p-1.5 text-[#4A4A46] hover:text-[#991B1B]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {tab === 'jobs' && <JobsManager />}
          {tab === 'opportunities' && <OpportunitiesManager />}
          {tab === 'ads' && <AdsManager />}
          {tab === 'seo' && <SeoTab />}
          {tab === 'setup' && <SupabaseSetupTab />}

          {tab === 'inbox' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#0B0B0A]">
                  Reader & Sponsor Inbox
                </h2>
                <p className="text-sm text-[#70706B] mt-0.5">
                  Messages submitted via Contact Us and Advertise With Us forms.
                </p>
              </div>
              {messages.length === 0 ? (
                <div className="bg-white border border-[#E5E5E0] p-10 text-center text-sm text-[#70706B]">
                  No messages received yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div key={msg.id} className="bg-white border border-[#E5E5E0] p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-[#3F6212] capitalize">
                            {msg.inquiryType} · {formatDate(msg.createdAt)}
                          </p>
                          <h3 className="font-serif text-lg font-semibold text-[#0B0B0A] mt-0.5">
                            {msg.subject}
                          </h3>
                          <p className="text-xs text-[#70706B]">
                            From {msg.name} ({msg.email})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteMessage(msg.id)}
                          aria-label="Delete message"
                          className="p-1.5 text-[#70706B] hover:text-[#991B1B]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="mt-3 pt-3 border-t border-[#E5E5E0] text-sm text-[#2A2A27] leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
