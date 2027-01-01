import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { AdSlotBanner } from './AdSlotBanner';

const NAV_SHORT_LABELS: Record<string, string> = {
  technology: 'Technology',
  'artificial-intelligence': 'AI',
  entrepreneurship: 'Entrepreneurship',
  investment: 'Investment',
  businesses: 'Businesses',
  'jobs-and-careers': 'Jobs',
  opportunities: 'Opportunities',
};

export function SiteHeader() {
  const { categories } = useCms();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E5E5E0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="font-serif text-[21px] sm:text-[23px] font-bold tracking-[-0.03em] text-[#0B0B0A] whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16]"
          >
            <span>SUNDAY OJUM</span>
          </Link>

          {/* Zone 2: Clean single-line category navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#4A4A46]"
          >
            {categories.map((cat) => {
              const target = `/category/${cat.slug}`;
              const active = location.pathname === target;
              return (
                <Link
                  key={cat.id}
                  to={target}
                  data-active={active}
                  className={`link-underline whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16] ${
                    active ? 'text-[#0B0B0A] font-semibold' : 'hover:text-[#0B0B0A]'
                  }`}
                >
                  {NAV_SHORT_LABELS[cat.slug] || cat.name}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary search control + mobile drawer toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? 'Close search' : 'Search publication'}
              className="h-10 px-3 inline-flex items-center gap-2 text-xs font-medium text-[#0B0B0A] hover:bg-[#F7F7F4] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16]"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center text-[#0B0B0A] hover:bg-[#F7F7F4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84CC16]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Inline expandable search bar */}
        {searchOpen && (
          <div className="border-t border-[#E5E5E0] bg-white">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[#70706B] shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, AI analysis, jobs, or fellowships..."
                className="flex-1 bg-transparent text-sm text-[#0B0B0A] placeholder:text-[#70706B] focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile navigation drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-[#E5E5E0] bg-white max-h-[80vh] overflow-y-auto">
            <div className="px-4 py-5 space-y-1">
              {categories.map((cat) => {
                const target = `/category/${cat.slug}`;
                const active = location.pathname === target;
                return (
                  <Link
                    key={cat.id}
                    to={target}
                    onClick={() => setMenuOpen(false)}
                    className={`block py-2.5 text-base font-medium border-b border-[#E5E5E0] last:border-b-0 ${
                      active ? 'text-[#3F6212] font-semibold' : 'text-[#0B0B0A]'
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
              <div className="pt-4 grid grid-cols-2 gap-3 text-sm text-[#4A4A46]">
                <Link to="/about" onClick={() => setMenuOpen(false)} className="hover:text-[#0B0B0A]">
                  About Us
                </Link>
                <Link to="/contact" onClick={() => setMenuOpen(false)} className="hover:text-[#0B0B0A]">
                  Contact Us
                </Link>
                <Link to="/advertise" onClick={() => setMenuOpen(false)} className="hover:text-[#0B0B0A]">
                  Advertise
                </Link>
                <Link to="/search" onClick={() => setMenuOpen(false)} className="hover:text-[#0B0B0A]">
                  Search Archive
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Configurable Below-Navigation Ad Placement (Adsterra / Sponsor) */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <AdSlotBanner placementKey="below_nav" />
      </div>
    </>
  );
}
