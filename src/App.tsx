import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdsterraGlobalScripts, AdminAdIsolationGuard } from './components/ads/AdsterraGlobalScripts';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { CmsProvider } from './context/CmsContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ArticlePage } from './pages/ArticlePage';
import { CategoryPage } from './pages/CategoryPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { StaticPage } from './pages/StaticPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0A]">
      <AdsterraGlobalScripts />
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AdminAdIsolationGuard />
        <Routes>
          {/* Separate, private Administration Dashboard */}
          <Route path="/admin/*" element={<AdminDashboardPage />} />

          {/* Public Editorial Publication */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            }
          />
          <Route
            path="/category/:slug"
            element={
              <PublicLayout>
                <CategoryPage />
              </PublicLayout>
            }
          />
          <Route
            path="/article/:slug"
            element={
              <PublicLayout>
                <ArticlePage />
              </PublicLayout>
            }
          />
          <Route
            path="/search"
            element={
              <PublicLayout>
                <SearchPage />
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <StaticPage variant="about" />
              </PublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <StaticPage variant="contact" />
              </PublicLayout>
            }
          />
          <Route
            path="/advertise"
            element={
              <PublicLayout>
                <StaticPage variant="advertise" />
              </PublicLayout>
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <PublicLayout>
                <StaticPage variant="privacy" />
              </PublicLayout>
            }
          />
          <Route
            path="/terms"
            element={
              <PublicLayout>
                <StaticPage variant="terms" />
              </PublicLayout>
            }
          />
          <Route
            path="/editorial-policy"
            element={
              <PublicLayout>
                <StaticPage variant="editorial" />
              </PublicLayout>
            }
          />
          <Route
            path="/disclaimer"
            element={
              <PublicLayout>
                <StaticPage variant="disclaimer" />
              </PublicLayout>
            }
          />
          <Route
            path="*"
            element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </CmsProvider>
  );
}
