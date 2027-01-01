import {
  SEED_AD_SLOTS,
  SEED_ARTICLES,
  SEED_CATEGORIES,
  SEED_CONTACT_MESSAGES,
  SEED_JOBS,
  SEED_LABELS,
  SEED_OPPORTUNITIES,
} from '../data/seedData';
import { estimateReadTime, generateId, slugify } from './format';
import { isSupabaseConfigured, supabase } from './supabase';
import type {
  AdSlot,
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

const STORAGE_KEY = 'sunday_ojum_cms_preview_v1';

interface LocalStore {
  categories: Category[];
  labels: Label[];
  articles: Article[];
  jobs: JobListing[];
  opportunities: OpportunityListing[];
  adSlots: AdSlot[];
  messages: ContactSubmission[];
}

function readLocalStore(): LocalStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: LocalStore = {
        categories: SEED_CATEGORIES,
        labels: SEED_LABELS,
        articles: SEED_ARTICLES,
        jobs: SEED_JOBS,
        opportunities: SEED_OPPORTUNITIES,
        adSlots: SEED_AD_SLOTS,
        messages: SEED_CONTACT_MESSAGES,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      categories: parsed.categories?.length ? parsed.categories : SEED_CATEGORIES,
      labels: parsed.labels?.length ? parsed.labels : SEED_LABELS,
      articles: Array.isArray(parsed.articles) ? parsed.articles : SEED_ARTICLES,
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : SEED_JOBS,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : SEED_OPPORTUNITIES,
      adSlots: parsed.adSlots?.length ? parsed.adSlots : SEED_AD_SLOTS,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return {
      categories: SEED_CATEGORIES,
      labels: SEED_LABELS,
      articles: SEED_ARTICLES,
      jobs: SEED_JOBS,
      opportunities: SEED_OPPORTUNITIES,
      adSlots: SEED_AD_SLOTS,
      messages: [],
    };
  }
}

function writeLocalStore(store: LocalStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function mapSupabaseArticle(row: Record<string, unknown>, categories: Category[], labels: Label[]): Article {
  const catId = String(row.category_id || '');
  const cat = categories.find((c) => c.id === catId);
  const relLabels = Array.isArray(row.article_labels)
    ? (row.article_labels as Array<{ label_id?: string }>)
        .map((rel) => labels.find((l) => l.id === rel.label_id))
        .filter((l): l is Label => Boolean(l))
    : [];

  return {
    id: String(row.id),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    excerpt: String(row.excerpt || ''),
    content: String(row.content || ''),
    featuredImageUrl: String(row.featured_image_url || ''),
    imageAlt: String(row.image_alt || row.title || ''),
    imageCaption: row.image_caption ? String(row.image_caption) : undefined,
    categoryId: catId,
    category: cat,
    labels: relLabels,
    authorName: String(row.author_name || 'Sunday Ojum Editorial'),
    authorRole: String(row.author_role || 'Editorial Desk'),
    status: (row.status as Article['status']) || 'draft',
    isFeatured: Boolean(row.is_featured),
    isTrending: Boolean(row.is_trending),
    isSample: Boolean(row.is_sample),
    viewsCount: Number(row.views_count || 0),
    readTimeMinutes: Number(row.read_time_minutes || 4),
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    canonicalUrl: row.canonical_url ? String(row.canonical_url) : undefined,
    publishedAt: row.published_at ? String(row.published_at) : null,
    scheduledFor: row.scheduled_for ? String(row.scheduled_for) : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapSupabaseJob(row: Record<string, unknown>): JobListing {
  return {
    id: String(row.id),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    company: String(row.company || ''),
    location: String(row.location || ''),
    workMode: (row.work_mode as JobListing['workMode']) || 'Hybrid',
    employmentType: (row.employment_type as JobListing['employmentType']) || 'Full-time',
    salaryRange: row.salary_range ? String(row.salary_range) : undefined,
    deadline: row.deadline ? String(row.deadline) : undefined,
    applyUrl: String(row.apply_url || '#'),
    summary: String(row.summary || ''),
    description: String(row.description || ''),
    requirements: String(row.requirements || ''),
    status: (row.status as JobListing['status']) || 'draft',
    isFeatured: Boolean(row.is_featured),
    isSample: Boolean(row.is_sample),
    publishedAt: row.published_at ? String(row.published_at) : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapSupabaseOpportunity(row: Record<string, unknown>): OpportunityListing {
  return {
    id: String(row.id),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    organization: String(row.organization || ''),
    opportunityType: (row.opportunity_type as OpportunityListing['opportunityType']) || 'scholarship',
    location: String(row.location || 'Global'),
    fundingAmount: row.funding_amount ? String(row.funding_amount) : undefined,
    deadline: row.deadline ? String(row.deadline) : undefined,
    applyUrl: String(row.apply_url || '#'),
    summary: String(row.summary || ''),
    description: String(row.description || ''),
    eligibility: String(row.eligibility || ''),
    status: (row.status as OpportunityListing['status']) || 'draft',
    isFeatured: Boolean(row.is_featured),
    isSample: Boolean(row.is_sample),
    publishedAt: row.published_at ? String(row.published_at) : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapSupabaseAdSlot(row: Record<string, unknown>): AdSlot {
  return {
    id: String(row.id),
    placementKey: row.placement_key as AdSlot['placementKey'],
    name: String(row.name || ''),
    description: String(row.description || ''),
    format: (row.format as AdSlot['format']) || 'banner',
    provider: (row.provider as AdSlot['provider']) || 'adsterra',
    embedCode: String(row.embed_code || ''),
    enabled: Boolean(row.enabled),
    maxHeightPx: Number(row.max_height_px || 240),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function fetchAllData(isAdmin: boolean) {
  if (isSupabaseConfigured && supabase) {
    const [catRes, lblRes, artRes, jobRes, oppRes, adRes, msgRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('labels').select('*').order('name', { ascending: true }),
      supabase
        .from('articles')
        .select('*, article_labels(label_id)')
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }),
      supabase.from('jobs').select('*').order('created_at', { ascending: false }),
      supabase.from('opportunities').select('*').order('created_at', { ascending: false }),
      supabase.from('ad_slots').select('*').order('placement_key', { ascending: true }),
      isAdmin
        ? supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
    ]);

    const categories: Category[] = (catRes.data || []).map((c: Record<string, unknown>) => ({
      id: String(c.id),
      name: String(c.name),
      slug: String(c.slug),
      description: String(c.description || ''),
      displayOrder: Number(c.display_order || 0),
    }));

    const labels: Label[] = (lblRes.data || []).map((l: Record<string, unknown>) => ({
      id: String(l.id),
      name: String(l.name),
      slug: String(l.slug),
    }));

    const articles = (artRes.data || []).map((a) =>
      mapSupabaseArticle(a as Record<string, unknown>, categories, labels)
    );
    const jobs = (jobRes.data || []).map((j) => mapSupabaseJob(j as Record<string, unknown>));
    const opportunities = (oppRes.data || []).map((o) =>
      mapSupabaseOpportunity(o as Record<string, unknown>)
    );

    const fetchedSlots = (adRes.data || []).map((s) =>
      mapSupabaseAdSlot(s as Record<string, unknown>)
    );
    // Ensure all 6 slot definitions are always available in UI
    const adSlots = SEED_AD_SLOTS.map(
      (fallback) => fetchedSlots.find((s) => s.placementKey === fallback.placementKey) || fallback
    );

    const messages: ContactSubmission[] = (msgRes.data || []).map(
      (m: Record<string, unknown>) => ({
        id: String(m.id),
        name: String(m.name),
        email: String(m.email),
        subject: String(m.subject),
        message: String(m.message),
        inquiryType: (m.inquiry_type as InquiryType) || 'general',
        createdAt: String(m.created_at),
      })
    );

    return {
      categories: categories.length ? categories : SEED_CATEGORIES,
      labels: labels.length ? labels : SEED_LABELS,
      articles,
      jobs,
      opportunities,
      adSlots,
      messages,
    };
  }

  return readLocalStore();
}

export async function saveArticle(input: ArticleInput, categories: Category[], labels: Label[]): Promise<Article> {
  const now = new Date().toISOString();
  const normalizedSlug = slugify(input.slug || input.title) || `article-${Date.now()}`;
  const readTime = input.readTimeMinutes || estimateReadTime(input.content);
  const publishedAt =
    input.status === 'published' ? input.publishedAt || now : input.publishedAt || null;
  const scheduledFor = input.status === 'scheduled' ? input.scheduledFor || null : null;

  if (isSupabaseConfigured && supabase) {
    const payload = {
      title: input.title.trim(),
      slug: normalizedSlug,
      excerpt: input.excerpt.trim(),
      content: input.content,
      featured_image_url: input.featuredImageUrl.trim() || null,
      image_alt: input.imageAlt.trim() || input.title.trim(),
      image_caption: input.imageCaption?.trim() || null,
      category_id: input.categoryId,
      author_name: input.authorName.trim() || 'Sunday Ojum Editorial',
      author_role: input.authorRole.trim() || 'Editorial Desk',
      status: input.status,
      is_featured: input.isFeatured,
      is_trending: input.isTrending,
      is_sample: Boolean(input.isSample),
      read_time_minutes: readTime,
      seo_title: input.seoTitle?.trim() || null,
      seo_description: input.seoDescription?.trim() || null,
      canonical_url: input.canonicalUrl?.trim() || null,
      published_at: publishedAt,
      scheduled_for: scheduledFor,
    };

    let rowId = input.id;
    let savedRow: Record<string, unknown>;

    if (rowId) {
      const { data, error } = await supabase
        .from('articles')
        .update(payload)
        .eq('id', rowId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      savedRow = data as Record<string, unknown>;
    } else {
      const { data, error } = await supabase
        .from('articles')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      savedRow = data as Record<string, unknown>;
      rowId = String(savedRow.id);
    }

    await supabase.from('article_labels').delete().eq('article_id', rowId);
    if (input.labelIds.length > 0) {
      const { error: lblErr } = await supabase.from('article_labels').insert(
        input.labelIds.map((labelId) => ({ article_id: rowId, label_id: labelId }))
      );
      if (lblErr) throw new Error(lblErr.message);
    }

    return mapSupabaseArticle(
      { ...savedRow, article_labels: input.labelIds.map((id) => ({ label_id: id })) },
      categories,
      labels
    );
  }

  const store = readLocalStore();
  const category = store.categories.find((c) => c.id === input.categoryId);
  const articleLabels = store.labels.filter((l) => input.labelIds.includes(l.id));
  const existingIdx = input.id ? store.articles.findIndex((a) => a.id === input.id) : -1;

  const saved: Article = {
    id: input.id || generateId('art'),
    title: input.title.trim(),
    slug: normalizedSlug,
    excerpt: input.excerpt.trim(),
    content: input.content,
    featuredImageUrl: input.featuredImageUrl.trim(),
    imageAlt: input.imageAlt.trim() || input.title.trim(),
    imageCaption: input.imageCaption?.trim() || undefined,
    categoryId: input.categoryId,
    category,
    labels: articleLabels,
    authorName: input.authorName.trim() || 'Sunday Ojum Editorial',
    authorRole: input.authorRole.trim() || 'Editorial Desk',
    status: input.status,
    isFeatured: input.isFeatured,
    isTrending: input.isTrending,
    isSample: Boolean(input.isSample),
    viewsCount: existingIdx >= 0 ? store.articles[existingIdx].viewsCount : 0,
    readTimeMinutes: readTime,
    seoTitle: input.seoTitle?.trim() || undefined,
    seoDescription: input.seoDescription?.trim() || undefined,
    canonicalUrl: input.canonicalUrl?.trim() || undefined,
    publishedAt,
    scheduledFor,
    createdAt: existingIdx >= 0 ? store.articles[existingIdx].createdAt : now,
    updatedAt: now,
  };

  if (existingIdx >= 0) {
    store.articles[existingIdx] = saved;
  } else {
    store.articles.unshift(saved);
  }
  writeLocalStore(store);
  return saved;
}

export async function deleteArticle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.articles = store.articles.filter((a) => a.id !== id);
  writeLocalStore(store);
}

export async function incrementViews(slug: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.rpc('increment_article_views', { target_slug: slug });
    return;
  }
  const store = readLocalStore();
  const item = store.articles.find((a) => a.slug === slug);
  if (item) {
    item.viewsCount += 1;
    writeLocalStore(store);
  }
}

export async function saveJob(input: JobInput): Promise<JobListing> {
  const now = new Date().toISOString();
  const normalizedSlug = slugify(input.slug || input.title) || `job-${Date.now()}`;

  if (isSupabaseConfigured && supabase) {
    const payload = {
      title: input.title.trim(),
      slug: normalizedSlug,
      company: input.company.trim(),
      location: input.location.trim(),
      work_mode: input.workMode,
      employment_type: input.employmentType,
      salary_range: input.salaryRange?.trim() || null,
      deadline: input.deadline || null,
      apply_url: input.applyUrl.trim(),
      summary: input.summary.trim(),
      description: input.description,
      requirements: input.requirements,
      status: input.status,
      is_featured: input.isFeatured,
      is_sample: Boolean(input.isSample),
      published_at: input.status === 'published' ? now : null,
    };

    const res = input.id
      ? await supabase.from('jobs').update(payload).eq('id', input.id).select('*').single()
      : await supabase.from('jobs').insert(payload).select('*').single();

    if (res.error) throw new Error(res.error.message);
    return mapSupabaseJob(res.data as Record<string, unknown>);
  }

  const store = readLocalStore();
  const existingIdx = input.id ? store.jobs.findIndex((j) => j.id === input.id) : -1;
  const saved: JobListing = {
    id: input.id || generateId('job'),
    title: input.title.trim(),
    slug: normalizedSlug,
    company: input.company.trim(),
    location: input.location.trim(),
    workMode: input.workMode,
    employmentType: input.employmentType,
    salaryRange: input.salaryRange?.trim() || undefined,
    deadline: input.deadline || undefined,
    applyUrl: input.applyUrl.trim(),
    summary: input.summary.trim(),
    description: input.description,
    requirements: input.requirements,
    status: input.status,
    isFeatured: input.isFeatured,
    isSample: Boolean(input.isSample),
    publishedAt: input.status === 'published' ? (existingIdx >= 0 ? store.jobs[existingIdx].publishedAt || now : now) : null,
    createdAt: existingIdx >= 0 ? store.jobs[existingIdx].createdAt : now,
    updatedAt: now,
  };
  if (existingIdx >= 0) store.jobs[existingIdx] = saved;
  else store.jobs.unshift(saved);
  writeLocalStore(store);
  return saved;
}

export async function deleteJob(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.jobs = store.jobs.filter((j) => j.id !== id);
  writeLocalStore(store);
}

export async function saveOpportunity(input: OpportunityInput): Promise<OpportunityListing> {
  const now = new Date().toISOString();
  const normalizedSlug = slugify(input.slug || input.title) || `opp-${Date.now()}`;

  if (isSupabaseConfigured && supabase) {
    const payload = {
      title: input.title.trim(),
      slug: normalizedSlug,
      organization: input.organization.trim(),
      opportunity_type: input.opportunityType,
      location: input.location.trim(),
      funding_amount: input.fundingAmount?.trim() || null,
      deadline: input.deadline || null,
      apply_url: input.applyUrl.trim(),
      summary: input.summary.trim(),
      description: input.description,
      eligibility: input.eligibility,
      status: input.status,
      is_featured: input.isFeatured,
      is_sample: Boolean(input.isSample),
      published_at: input.status === 'published' ? now : null,
    };

    const res = input.id
      ? await supabase.from('opportunities').update(payload).eq('id', input.id).select('*').single()
      : await supabase.from('opportunities').insert(payload).select('*').single();

    if (res.error) throw new Error(res.error.message);
    return mapSupabaseOpportunity(res.data as Record<string, unknown>);
  }

  const store = readLocalStore();
  const existingIdx = input.id ? store.opportunities.findIndex((o) => o.id === input.id) : -1;
  const saved: OpportunityListing = {
    id: input.id || generateId('opp'),
    title: input.title.trim(),
    slug: normalizedSlug,
    organization: input.organization.trim(),
    opportunityType: input.opportunityType,
    location: input.location.trim(),
    fundingAmount: input.fundingAmount?.trim() || undefined,
    deadline: input.deadline || undefined,
    applyUrl: input.applyUrl.trim(),
    summary: input.summary.trim(),
    description: input.description,
    eligibility: input.eligibility,
    status: input.status,
    isFeatured: input.isFeatured,
    isSample: Boolean(input.isSample),
    publishedAt: input.status === 'published' ? (existingIdx >= 0 ? store.opportunities[existingIdx].publishedAt || now : now) : null,
    createdAt: existingIdx >= 0 ? store.opportunities[existingIdx].createdAt : now,
    updatedAt: now,
  };
  if (existingIdx >= 0) store.opportunities[existingIdx] = saved;
  else store.opportunities.unshift(saved);
  writeLocalStore(store);
  return saved;
}

export async function deleteOpportunity(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('opportunities').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.opportunities = store.opportunities.filter((o) => o.id !== id);
  writeLocalStore(store);
}

export async function saveAdSlot(slot: AdSlot): Promise<AdSlot> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('ad_slots')
      .upsert(
        {
          placement_key: slot.placementKey,
          name: slot.name,
          description: slot.description,
          format: slot.format,
          provider: slot.provider,
          embed_code: slot.embedCode,
          enabled: slot.enabled,
          max_height_px: slot.maxHeightPx,
          updated_at: now,
        },
        { onConflict: 'placement_key' }
      )
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return mapSupabaseAdSlot(data as Record<string, unknown>);
  }

  const store = readLocalStore();
  const updated: AdSlot = { ...slot, updatedAt: now };
  const idx = store.adSlots.findIndex((s) => s.placementKey === slot.placementKey);
  if (idx >= 0) store.adSlots[idx] = updated;
  else store.adSlots.push(updated);
  writeLocalStore(store);
  return updated;
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: InquiryType;
}): Promise<ContactSubmission> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('contact_messages')
      .insert({
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        inquiry_type: payload.inquiryType,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return {
      id: String(data.id),
      name: String(data.name),
      email: String(data.email),
      subject: String(data.subject),
      message: String(data.message),
      inquiryType: (data.inquiry_type as InquiryType) || 'general',
      createdAt: String(data.created_at),
    };
  }

  const store = readLocalStore();
  const created: ContactSubmission = {
    id: generateId('msg'),
    ...payload,
    createdAt: now,
  };
  store.messages.unshift(created);
  writeLocalStore(store);
  return created;
}

export async function deleteContactMessage(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.messages = store.messages.filter((m) => m.id !== id);
  writeLocalStore(store);
}

export async function createLabel(name: string): Promise<Label> {
  const trimmed = name.trim();
  const slug = slugify(trimmed);
  if (!trimmed || !slug) throw new Error('Enter a valid label name.');

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('labels')
      .upsert({ name: trimmed, slug }, { onConflict: 'slug' })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return { id: String(data.id), name: String(data.name), slug: String(data.slug) };
  }

  const store = readLocalStore();
  const existing = store.labels.find((l) => l.slug === slug);
  if (existing) return existing;
  const created: Label = { id: generateId('lbl'), name: trimmed, slug };
  store.labels.push(created);
  writeLocalStore(store);
  return created;
}
