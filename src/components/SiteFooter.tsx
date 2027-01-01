import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';

export function SiteFooter() {
  const { categories } = useCms();

  return (
    <footer className="mt-20 border-t border-[#0B0B0A] bg-[#F7F7F4] text-[#0B0B0A]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E5E5E0]">
          {/* Publication identity */}
          <div className="md:col-span-5 pr-4">
            <Link to="/" className="font-serif text-2xl font-bold tracking-[-0.03em] text-[#0B0B0A]">
              SUNDAY OJUM
            </Link>
            <p className="mt-2 text-sm font-medium text-[#3F6212]">
              Ideas. Innovation. Opportunities.
            </p>
            <p className="mt-4 text-sm text-[#4A4A46] leading-relaxed max-w-sm">
              An independent digital publication examining technology, artificial intelligence,
              entrepreneurship, capital markets, business strategy, and global career opportunities.
            </p>
          </div>

          {/* Sections */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#70706B] mb-4">
              Sections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#2A2A27]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#3F6212] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Publication */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#70706B] mb-4">
              Publication
            </h3>
            <ul className="space-y-2.5 text-sm text-[#2A2A27]">
              <li><Link to="/about" className="hover:text-[#3F6212] transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#3F6212] transition-colors">Contact Us</Link></li>
              <li><Link to="/advertise" className="hover:text-[#3F6212] transition-colors">Advertise With Us</Link></li>
              <li><Link to="/search" className="hover:text-[#3F6212] transition-colors">Search</Link></li>
              <li><Link to="/editorial-policy" className="hover:text-[#3F6212] transition-colors">Editorial Policy</Link></li>
            </ul>
          </div>

          {/* Legal & Access */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#70706B] mb-4">
              Standards
            </h3>
            <ul className="space-y-2.5 text-sm text-[#2A2A27]">
              <li><Link to="/privacy-policy" className="hover:text-[#3F6212] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#3F6212] transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#3F6212] transition-colors">Disclaimer</Link></li>
              <li>
                <a href="/sitemap.xml" className="hover:text-[#3F6212] transition-colors">
                  XML Sitemap
                </a>
              </li>
              <li>
                <Link to="/admin" className="font-medium text-[#0B0B0A] hover:text-[#3F6212] transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#70706B]">
          <p>© {new Date().getFullYear()} SUNDAY OJUM. All rights reserved.</p>
          <p>Published independently · Ideas. Innovation. Opportunities.</p>
        </div>
      </div>
    </footer>
  );
}
