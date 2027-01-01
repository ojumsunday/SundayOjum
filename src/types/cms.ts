export type ArticleStatus = 'draft' | 'published' | 'scheduled';
export type ListingStatus = 'draft' | 'published' | 'closed';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Fellowship';
export type OpportunityType = 'scholarship' | 'grant' | 'fellowship' | 'accelerator' | 'competition';
export type AdPlacementKey =
  | 'below_nav'
  | 'home_between_sections'
  | 'article_in_content'
  | 'between_jobs'
  | 'sidebar'
  | 'below_article';
export type AdFormat = 'banner' | 'native_banner' | 'responsive';
export type AdProvider = 'adsterra' | 'custom';
export type InquiryType = 'general' | 'editorial' | 'advertising' | 'correction';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export interface Label {
  id: string;
  name: string;
  slug: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  imageAlt: string;
  imageCaption?: string;
  categoryId: string;
  category?: Category;
  labels: Label[];
  authorName: string;
  authorRole: string;
  status: ArticleStatus;
  isFeatured: boolean;
  isTrending: boolean;
  isSample?: boolean;
  viewsCount: number;
  readTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  publishedAt?: string | null;
  scheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleInput {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  imageAlt: string;
  imageCaption?: string;
  categoryId: string;
  labelIds: string[];
  authorName: string;
  authorRole: string;
  status: ArticleStatus;
  isFeatured: boolean;
  isTrending: boolean;
  isSample?: boolean;
  readTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  publishedAt?: string | null;
  scheduledFor?: string | null;
}

export interface JobListing {
  id: string;
  title: string;
  slug: string;
  company: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryRange?: string;
  deadline?: string;
  applyUrl: string;
  summary: string;
  description: string;
  requirements: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSample?: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobInput {
  id?: string;
  title: string;
  slug: string;
  company: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryRange?: string;
  deadline?: string;
  applyUrl: string;
  summary: string;
  description: string;
  requirements: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSample?: boolean;
}

export interface OpportunityListing {
  id: string;
  title: string;
  slug: string;
  organization: string;
  opportunityType: OpportunityType;
  location: string;
  fundingAmount?: string;
  deadline?: string;
  applyUrl: string;
  summary: string;
  description: string;
  eligibility: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSample?: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityInput {
  id?: string;
  title: string;
  slug: string;
  organization: string;
  opportunityType: OpportunityType;
  location: string;
  fundingAmount?: string;
  deadline?: string;
  applyUrl: string;
  summary: string;
  description: string;
  eligibility: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSample?: boolean;
}

export interface AdSlot {
  id: string;
  placementKey: AdPlacementKey;
  name: string;
  description: string;
  format: AdFormat;
  provider: AdProvider;
  embedCode: string;
  enabled: boolean;
  maxHeightPx: number;
  updatedAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: InquiryType;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'editor';
  mode: 'supabase' | 'local-preview';
}
