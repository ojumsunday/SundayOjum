import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useSeoMeta } from '../lib/seo';

export function AdminLoginPage() {
  const { isSupabaseConnected, hasLocalAdminClaim, signInAdmin, claimLocalAdmin, notify } = useCms();

  const isFirstRunClaim = !isSupabaseConnected && !hasLocalAdminClaim;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useSeoMeta({
    title: 'Admin Sign In',
    description: 'Private publishing and administration dashboard for SUNDAY OJUM.',
    noIndex: true,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isFirstRunClaim) {
        await claimLocalAdmin(email, password, fullName);
      } else {
        await signInAdmin(email, password);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] flex flex-col">
      <div className="px-6 py-5 border-b border-[#E5E5E0] bg-white flex items-center justify-between">
        <span className="font-serif text-xl font-bold tracking-[-0.03em] text-[#0B0B0A]">
          SUNDAY OJUM
        </span>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4A46] hover:text-[#0B0B0A]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Publication
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white border border-[#0B0B0A] p-7 sm:p-9">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#3F6212] mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Private Administration</span>
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-[-0.02em] text-[#0B0B0A]">
            {isFirstRunClaim ? 'Set Up Preview Admin' : 'Publisher Sign In'}
          </h1>

          <p className="mt-2 text-sm text-[#4A4A46] leading-relaxed">
            {isSupabaseConnected
              ? 'Sign in with your authorised Supabase administrator credentials.'
              : isFirstRunClaim
                ? 'Supabase is not connected yet. Create a local administrator account (stored only in this browser) to test publishing, scheduling, ads, and SEO.'
                : 'Sign in with the local administrator credentials you configured for this browser preview.'}
          </p>

          {error && (
            <div className="mt-5 p-3 bg-[#0B0B0A] text-white text-xs leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isFirstRunClaim && (
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sunday Ojum"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@sundayojum.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={isFirstRunClaim ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isFirstRunClaim ? 'Minimum 8 characters' : 'Enter password'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Verifying...'
                : isFirstRunClaim
                  ? 'Create Admin Workspace'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          {!isSupabaseConnected && (
            <p className="mt-5 pt-4 border-t border-[#E5E5E0] text-xs text-[#70706B] leading-relaxed">
              For production deployment, connect a Supabase project using{' '}
              <code className="font-mono text-[11px]">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-[11px]">VITE_SUPABASE_ANON_KEY</code>. See{' '}
              <code className="font-mono text-[11px]">SUPABASE_SETUP.md</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
