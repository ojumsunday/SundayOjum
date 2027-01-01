import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_AD_SLOTS, SEED_CATEGORIES, SEED_LABELS } from '../data/seedData';
import { isArticleEffectivelyPublished, sha256Hex } from '../lib/format';
import {
  createLabel as repoCreateLabel,
  deleteArticle as repoDeleteArticle,
  deleteContactMessage as repoDeleteContactMessage,
  deleteJob as repoDeleteJob,
  deleteOpportunity as repoDeleteOpportunity,
  fetchAllData,
  incrementViews as repoIncrementViews,
  saveAdSlot as repoSaveAdSlot,
  saveArticle as repoSaveArticle,
  saveJob as repoSaveJob,
  saveOpportunity as repoSaveOpportunity,
  submitContactMessage as repoSubmitContact,
} from '../lib/repository';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AdPlacementKey,
  AdSlot,
  AdminUser,
  Article,
  ArticleInput,
  Category,
  ContactSubmission,
  InquiryType,
  JobInput,
  JobListing,
  Label,
  OpportunityInput,
  OpportunityListing,
} from '../types/cms';

const LOCAL_ADMIN_CRED_KEY = 'sunday_ojum_local_admin_cred_v1';

interface LocalAdminCredential {
  email: string;
  passwordHash: string;
  fullName: string;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface CmsContextValue {
  loading: boolean;
  isSupabaseConnected: boolean;
  categories: Category[];
  labels: Label[];
  allArticles: Article[];
  publishedArticles: Article[];
  allJobs: JobListing[];
  publishedJobs: JobListing[];
  allOpportunities: OpportunityListing[];
  publishedOpportunities: OpportunityListing[];
  adSlots: AdSlot[];
  messages: ContactSubmission[];
  adminUser: AdminUser | null;
  hasLocalAdminClaim: boolean;
  refreshData: () => Promise<void>;
  getAdSlot: (key: AdPlacementKey) => AdSlot | undefined;
  signInAdmin: (email: string, password: string) => Promise<void>;
  claimLocalAdmin: (email: string, password: string, fullName: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveArticle: (input: ArticleInput) => Promise<Article>;
  deleteArticle: (id: string) => Promise<void>;
  recordArticleView: (slug: string) => void;
  saveJob: (input: JobInput) => Promise<JobListing>;
  deleteJob: (id: string) => Promise<void>;
  saveOpportunity: (input: OpportunityInput) => Promise<OpportunityListing>;
  deleteOpportunity: (id: string) => Promise<void>;
  saveAdSlot: (slot: AdSlot) => Promise<AdSlot>;
  submitMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    inquiryType: InquiryType;
  }) => Promise<ContactSubmission>;
  deleteMessage: (id: string) => Promise<void>;
  addLabel: (name: string) => Promise<Label>;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function readLocalAdminCred(): LocalAdminCredential | null {
  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_CRED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalAdminCredential>;
    if (parsed.email && parsed.passwordHash) {
      return {
        email: parsed.email,
        passwordHash: parsed.passwordHash,
        fullName: parsed.fullName || 'Editorial Administrator',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [labels, setLabels] = useState<Label[]>(SEED_LABELS);
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [allJobs, setAllJobs] = useState<JobListing[]>([]);
  const [allOpportunities, setAllOpportunities] = useState<OpportunityListing[]>([]);
  const [adSlots, setAdSlots] = useState<AdSlot[]>(SEED_AD_SLOTS);
  const [messages, setMessages] = useState<ContactSubmission[]>([]);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [hasLocalAdminClaim, setHasLocalAdminClaim] = useState<boolean>(() =>
    Boolean(readLocalAdminCred())
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshData = useCallback(async (adminOverride?: boolean) => {
    const data = await fetchAllData(adminOverride ?? Boolean(adminUser));
    setCategories(data.categories);
    setLabels(data.labels);
    setAllArticles(data.articles);
    setAllJobs(data.jobs);
    setAllOpportunities(data.opportunities);
    setAdSlots(data.adSlots);
    setMessages(data.messages);
  }, [adminUser]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        let initialAdmin: AdminUser | null = null;
        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            const { data: profile } = await supabase
              .from('admin_profiles')
              .select('id, email, full_name, role')
              .eq('id', data.session.user.id)
              .maybeSingle();
            if (profile) {
              initialAdmin = {
                id: String(profile.id),
                email: String(profile.email),
                fullName: String(profile.full_name || 'Administrator'),
                role: profile.role === 'admin' ? 'admin' : 'editor',
                mode: 'supabase',
              };
            }
          }
        }

        const data = await fetchAllData(Boolean(initialAdmin));
        if (!active) return;
        setAdminUser(initialAdmin);
        setCategories(data.categories);
        setLabels(data.labels);
        setAllArticles(data.articles);
        setAllJobs(data.jobs);
        setAllOpportunities(data.opportunities);
        setAdSlots(data.adSlots);
        setMessages(data.messages);
      } catch (err) {
        if (active) {
          notify(
            err instanceof Error ? err.message : 'Unable to load publication data.',
            'error'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [notify]);

  const publishedArticles = useMemo(() => {
    return allArticles
      .filter((a) => isArticleEffectivelyPublished(a.status, a.publishedAt, a.scheduledFor))
      .sort((a, b) => {
        const da = new Date(a.publishedAt || a.scheduledFor || a.createdAt).getTime();
        const db = new Date(b.publishedAt || b.scheduledFor || b.createdAt).getTime();
        return db - da;
      });
  }, [allArticles]);

  const publishedJobs = useMemo(
    () => allJobs.filter((j) => j.status === 'published'),
    [allJobs]
  );

  const publishedOpportunities = useMemo(
    () => allOpportunities.filter((o) => o.status === 'published'),
    [allOpportunities]
  );

  const getAdSlot = useCallback(
    (key: AdPlacementKey) => adSlots.find((s) => s.placementKey === key),
    [adSlots]
  );

  const claimLocalAdmin = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (isSupabaseConfigured) {
        throw new Error('Use your Supabase administrator account to sign in.');
      }
      const existing = readLocalAdminCred();
      if (existing) {
        throw new Error('An administrator passcode has already been claimed for this browser preview.');
      }
      if (!email.includes('@') || password.length < 8) {
        throw new Error('Provide a valid email and a password of at least 8 characters.');
      }
      const passwordHash = await sha256Hex(`${email.toLowerCase().trim()}::${password}`);
      const cred: LocalAdminCredential = {
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName: fullName.trim() || 'Sunday Ojum',
      };
      localStorage.setItem(LOCAL_ADMIN_CRED_KEY, JSON.stringify(cred));
      setHasLocalAdminClaim(true);
      setAdminUser({
        id: 'local-admin',
        email: cred.email,
        fullName: cred.fullName,
        role: 'admin',
        mode: 'local-preview',
      });
      await refreshData(true);
      notify('Local preview admin workspace created.', 'success');
    },
    [notify, refreshData]
  );

  const signInAdmin = useCallback(
    async (email: string, password: string) => {
      const normalizedEmail = email.toLowerCase().trim();
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw new Error(error.message);
        if (!data.user) throw new Error('Unable to verify administrator session.');

        const { data: profile, error: profileErr } = await supabase
          .from('admin_profiles')
          .select('id, email, full_name, role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profileErr || !profile) {
          await supabase.auth.signOut();
          throw new Error('This account is not authorised in public.admin_profiles.');
        }

        setAdminUser({
          id: String(profile.id),
          email: String(profile.email),
          fullName: String(profile.full_name || 'Administrator'),
          role: profile.role === 'admin' ? 'admin' : 'editor',
          mode: 'supabase',
        });
        await refreshData(true);
        notify('Signed in to the publishing dashboard.', 'success');
        return;
      }

      const stored = readLocalAdminCred();
      if (!stored) {
        throw new Error('Claim your local preview administrator account first.');
      }
      const attemptHash = await sha256Hex(`${normalizedEmail}::${password}`);
      if (stored.email !== normalizedEmail || stored.passwordHash !== attemptHash) {
        throw new Error('Invalid administrator email or password.');
      }

      setAdminUser({
        id: 'local-admin',
        email: stored.email,
        fullName: stored.fullName,
        role: 'admin',
        mode: 'local-preview',
      });
      await refreshData(true);
      notify('Signed in to local preview dashboard.', 'success');
    },
    [notify, refreshData]
  );

  const signOutAdmin = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setAdminUser(null);
    notify('Signed out of the admin dashboard.', 'info');
  }, [notify]);

  const handleSaveArticle = useCallback(
    async (input: ArticleInput) => {
      const saved = await repoSaveArticle(input, categories, labels);
      await refreshData();
      return saved;
    },
    [categories, labels, refreshData]
  );

  const handleDeleteArticle = useCallback(
    async (id: string) => {
      await repoDeleteArticle(id);
      await refreshData();
    },
    [refreshData]
  );

  const recordArticleView = useCallback((slug: string) => {
    void repoIncrementViews(slug);
    setAllArticles((prev) =>
      prev.map((a) => (a.slug === slug ? { ...a, viewsCount: a.viewsCount + 1 } : a))
    );
  }, []);

  const handleSaveJob = useCallback(
    async (input: JobInput) => {
      const saved = await repoSaveJob(input);
      await refreshData();
      return saved;
    },
    [refreshData]
  );

  const handleDeleteJob = useCallback(
    async (id: string) => {
      await repoDeleteJob(id);
      await refreshData();
    },
    [refreshData]
  );

  const handleSaveOpportunity = useCallback(
    async (input: OpportunityInput) => {
      const saved = await repoSaveOpportunity(input);
      await refreshData();
      return saved;
    },
    [refreshData]
  );

  const handleDeleteOpportunity = useCallback(
    async (id: string) => {
      await repoDeleteOpportunity(id);
      await refreshData();
    },
    [refreshData]
  );

  const handleSaveAdSlot = useCallback(
    async (slot: AdSlot) => {
      const saved = await repoSaveAdSlot(slot);
      await refreshData();
      return saved;
    },
    [refreshData]
  );

  const handleSubmitMessage = useCallback(
    async (payload: {
      name: string;
      email: string;
      subject: string;
      message: string;
      inquiryType: InquiryType;
    }) => {
      const created = await repoSubmitContact(payload);
      if (adminUser) await refreshData(true);
      return created;
    },
    [adminUser, refreshData]
  );

  const handleDeleteMessage = useCallback(
    async (id: string) => {
      await repoDeleteContactMessage(id);
      await refreshData();
    },
    [refreshData]
  );

  const handleAddLabel = useCallback(
    async (name: string) => {
      const created = await repoCreateLabel(name);
      await refreshData();
      return created;
    },
    [refreshData]
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      loading,
      isSupabaseConnected: isSupabaseConfigured,
      categories,
      labels,
      allArticles,
      publishedArticles,
      allJobs,
      publishedJobs,
      allOpportunities,
      publishedOpportunities,
      adSlots,
      messages,
      adminUser,
      hasLocalAdminClaim,
      refreshData,
      getAdSlot,
      signInAdmin,
      claimLocalAdmin,
      signOutAdmin,
      saveArticle: handleSaveArticle,
      deleteArticle: handleDeleteArticle,
      recordArticleView,
      saveJob: handleSaveJob,
      deleteJob: handleDeleteJob,
      saveOpportunity: handleSaveOpportunity,
      deleteOpportunity: handleDeleteOpportunity,
      saveAdSlot: handleSaveAdSlot,
      submitMessage: handleSubmitMessage,
      deleteMessage: handleDeleteMessage,
      addLabel: handleAddLabel,
      notify,
    }),
    [
      loading,
      categories,
      labels,
      allArticles,
      publishedArticles,
      allJobs,
      publishedJobs,
      allOpportunities,
      publishedOpportunities,
      adSlots,
      messages,
      adminUser,
      hasLocalAdminClaim,
      refreshData,
      getAdSlot,
      signInAdmin,
      claimLocalAdmin,
      signOutAdmin,
      handleSaveArticle,
      handleDeleteArticle,
      recordArticleView,
      handleSaveJob,
      handleDeleteJob,
      handleSaveOpportunity,
      handleDeleteOpportunity,
      handleSaveAdSlot,
      handleSubmitMessage,
      handleDeleteMessage,
      handleAddLabel,
      notify,
    ]
  );

  return (
    <CmsContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 text-sm font-medium border shadow-sm transition-opacity ${
                toast.tone === 'error'
                  ? 'bg-[#0B0B0A] text-white border-[#0B0B0A]'
                  : toast.tone === 'success'
                    ? 'bg-[#ECFCCB] text-[#1A2E05] border-[#84CC16]'
                    : 'bg-white text-[#0B0B0A] border-[#E5E5E0]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
