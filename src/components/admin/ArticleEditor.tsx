import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, Eye, Plus, Upload, X } from 'lucide-react';
import { ArticleContentRenderer } from '../ArticleContentRenderer';
import { EditorialImage } from '../EditorialImage';
import { useCms } from '../../context/CmsContext';
import { estimateReadTime, formatDate, formatDateTimeInput, slugify } from '../../lib/format';
import { SITE_URL, uploadImageToMediaBucket } from '../../lib/supabase';
import type { Article, ArticleStatus } from '../../types/cms';

interface ArticleEditorProps {
  article?: Article | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ArticleEditor({ article, onClose, onSaved }: ArticleEditorProps) {
  const { categories, labels, saveArticle, addLabel, notify } = useCms();

  const [title, setTitle] = useState(article?.title || '');
  const [slug, setSlug] = useState(article?.slug || '');
  const [slugLocked, setSlugLocked] = useState(Boolean(article));
  const [excerpt, setExcerpt] = useState(article?.excerpt || '');
  const [content, setContent] = useState(article?.content || '');
  const [featuredImageUrl, setFeaturedImageUrl] = useState(article?.featuredImageUrl || '');
  const [imageAlt, setImageAlt] = useState(article?.imageAlt || '');
  const [imageCaption, setImageCaption] = useState(article?.imageCaption || '');
  const [categoryId, setCategoryId] = useState(article?.categoryId || categories[0]?.id || '');
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>(
    article?.labels.map((l) => l.id) || []
  );
  const [newLabelName, setNewLabelName] = useState('');
  const [authorName, setAuthorName] = useState(article?.authorName || 'Sunday Ojum Editorial');
  const [authorRole, setAuthorRole] = useState(article?.authorRole || 'Editorial Desk');
  const [status, setStatus] = useState<ArticleStatus>(article?.status || 'draft');
  const [scheduledFor, setScheduledFor] = useState(formatDateTimeInput(article?.scheduledFor));
  const [isFeatured, setIsFeatured] = useState(Boolean(article?.isFeatured));
  const [isTrending, setIsTrending] = useState(Boolean(article?.isTrending));
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(article?.canonicalUrl || '');

  const [previewMode, setPreviewMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const activeCategory = categories.find((c) => c.id === categoryId);
  const effectiveSeoTitle = (seoTitle || title || 'Untitled Article').slice(0, 120);
  const effectiveSeoDesc = (seoDescription || excerpt || 'Add a concise description for search engines.').slice(0, 220);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugLocked) {
      setSlug(slugify(val));
    }
  };

  const toggleLabel = (id: string) => {
    setSelectedLabelIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddNewLabel = async () => {
    const cleaned = newLabelName.trim();
    if (!cleaned) return;
    try {
      const created = await addLabel(cleaned);
      setSelectedLabelIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
      setNewLabelName('');
      notify(`Label "${created.name}" ready.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add label.', 'error');
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToMediaBucket(file);
      setFeaturedImageUrl(url);
      if (!imageAlt) setImageAlt(title || file.name.replace(/\.[^.]+$/, ''));
      notify('Featured image uploaded.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => (prev ? `${prev}\n\n${snippet}` : snippet));
  };

  const submitWithStatus = async (targetStatus: ArticleStatus) => {
    if (!title.trim()) {
      notify('Article title is required.', 'error');
      return;
    }
    if (!categoryId) {
      notify('Please select a category.', 'error');
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledFor) {
      notify('Choose a future date and time to schedule this article.', 'error');
      return;
    }

    setSaving(true);
    try {
      await saveArticle({
        id: article?.id,
        title: title.trim(),
        slug: slugify(slug || title),
        excerpt: excerpt.trim(),
        content,
        featuredImageUrl: featuredImageUrl.trim(),
        imageAlt: imageAlt.trim() || title.trim(),
        imageCaption: imageCaption.trim() || undefined,
        categoryId,
        labelIds: selectedLabelIds,
        authorName,
        authorRole,
        status: targetStatus,
        isFeatured,
        isTrending,
        isSample: false,
        readTimeMinutes: estimateReadTime(content),
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
        canonicalUrl: canonicalUrl.trim() || undefined,
        publishedAt:
          targetStatus === 'published'
            ? article?.publishedAt || new Date().toISOString()
            : article?.publishedAt || null,
        scheduledFor:
          targetStatus === 'scheduled' ? new Date(scheduledFor).toISOString() : null,
      });
      notify(
        targetStatus === 'published'
          ? 'Article published live.'
          : targetStatus === 'scheduled'
            ? 'Article scheduled for publication.'
            : 'Draft saved.',
        'success'
      );
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save article.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitWithStatus(status);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5E5E0]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4A46] hover:text-[#0B0B0A]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Articles
          </button>
          <span className="text-[#E5E5E0]">|</span>
          <h2 className="font-serif text-xl font-semibold text-[#0B0B0A]">
            {article ? 'Edit Article' : 'New Article'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors ${
              previewMode
                ? 'bg-[#ECFCCB] border-[#84CC16] text-[#1A2E05]'
                : 'bg-white border-[#E5E5E0] text-[#0B0B0A] hover:border-[#0B0B0A]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {previewMode ? 'Back to Editor' : 'Preview'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void submitWithStatus('draft')}
            className="px-3.5 py-2 text-xs font-medium border border-[#E5E5E0] bg-white text-[#0B0B0A] hover:border-[#0B0B0A] disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void submitWithStatus(status === 'scheduled' ? 'scheduled' : 'published')}
            className="px-4 py-2 text-xs font-semibold bg-[#0B0B0A] text-white hover:bg-[#3F6212] disabled:opacity-50 transition-colors"
          >
            {saving
              ? 'Saving...'
              : status === 'scheduled'
                ? 'Save Schedule'
                : 'Publish Now'}
          </button>
        </div>
      </div>

      {/* Preview Mode */}
      {previewMode ? (
        <div className="bg-white border border-[#E5E5E0] p-6 sm:p-10 max-w-4xl">
          <div className="pb-4 mb-6 border-b border-[#E5E5E0] flex items-center justify-between text-xs text-[#70706B]">
            <span>Article Preview — {status.toUpperCase()}</span>
            <span>Estimated {estimateReadTime(content)} min read</span>
          </div>
          <p className="text-xs font-semibold text-[#3F6212] mb-2">
            {activeCategory?.name || 'Editorial'} · {formatDate(new Date().toISOString())}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B0B0A] leading-tight">
            {title || 'Untitled Article'}
          </h1>
          <p className="mt-3 text-lg text-[#4A4A46] leading-relaxed">{excerpt}</p>
          <p className="mt-4 text-xs text-[#70706B]">
            By <span className="font-medium text-[#0B0B0A]">{authorName}</span> — {authorRole}
          </p>
          {featuredImageUrl && (
            <div className="my-8">
              <EditorialImage
                src={featuredImageUrl}
                alt={imageAlt || title}
                aspectClass="aspect-[16/9]"
                caption={imageCaption}
              />
            </div>
          )}
          <ArticleContentRenderer content={content || 'Start writing article prose to preview it here.'} showInlineAd={false} />
        </div>
      ) : (
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left Main Composer */}
          <div className="xl:col-span-8 space-y-6">
            <div className="bg-white border border-[#E5E5E0] p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                  Headline
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Write a clear, authoritative headline..."
                  className="w-full px-3.5 py-2.5 text-lg font-serif font-semibold bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#0B0B0A]">
                    URL Slug
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugLocked(false);
                      setSlug(slugify(title));
                    }}
                    className="text-[11px] text-[#3F6212] hover:underline"
                  >
                    Regenerate from title
                  </button>
                </div>
                <div className="flex items-center border border-[#E5E5E0] bg-[#F7F7F4]">
                  <span className="px-3 text-xs text-[#70706B] font-mono border-r border-[#E5E5E0] whitespace-nowrap">
                    /article/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setSlug(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-xs font-mono bg-transparent text-[#0B0B0A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                  Excerpt / Deck
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A crisp 1–2 sentence summary shown on the homepage and search cards."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-[#0B0B0A]">
                    Article Body (Markdown)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => insertSnippet('## Section Heading')}
                      className="px-2 py-1 border border-[#E5E5E0] hover:border-[#0B0B0A]"
                    >
                      H2
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('### Subheading')}
                      className="px-2 py-1 border border-[#E5E5E0] hover:border-[#0B0B0A]"
                    >
                      H3
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('> Add a memorable pull quote here.')}
                      className="px-2 py-1 border border-[#E5E5E0] hover:border-[#0B0B0A]"
                    >
                      Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('- First key point\n- Second key point')}
                      className="px-2 py-1 border border-[#E5E5E0] hover:border-[#0B0B0A]"
                    >
                      List
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('[Link text](https://example.com)')}
                      className="px-2 py-1 border border-[#E5E5E0] hover:border-[#0B0B0A]"
                    >
                      Link
                    </button>
                  </div>
                </div>
                <textarea
                  rows={16}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your article here. Blank lines separate paragraphs. An inline ad unit appears automatically after paragraph 3 when enabled."
                  className="w-full px-3.5 py-3 text-sm leading-relaxed font-sans bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A] focus:outline-none focus:border-[#0B0B0A]"
                />
                <p className="mt-1.5 text-[11px] text-[#70706B] tabular-nums">
                  {content.trim().split(/\s+/).filter(Boolean).length} words · Est.{' '}
                  {estimateReadTime(content)} min read
                </p>
              </div>
            </div>

            {/* SEO Metadata Panel */}
            <div className="bg-white border border-[#E5E5E0] p-6 space-y-4">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                Search Engine Optimisation (SEO)
              </h3>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-[#0B0B0A]">SEO Title</label>
                  <span className="text-[#70706B] tabular-nums">{seoTitle.length}/60</span>
                </div>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || 'Defaults to article headline'}
                  className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-[#0B0B0A]">Meta Description</label>
                  <span className="text-[#70706B] tabular-nums">{seoDescription.length}/160</span>
                </div>
                <textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder={excerpt || 'Defaults to article excerpt'}
                  className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1">
                  Canonical URL (optional)
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder={`/article/${slug || 'your-slug'}`}
                  className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                />
              </div>

              {/* Search Snippet Preview */}
              <div className="mt-4 p-4 bg-[#F7F7F4] border border-[#E5E5E0]">
                <p className="text-[11px] text-[#70706B] mb-1 truncate">
                  {SITE_URL}/article/{slug || 'article-slug'}
                </p>
                <p className="text-base font-medium text-[#1D4ED8] leading-snug truncate">
                  {effectiveSeoTitle} — SUNDAY OJUM
                </p>
                <p className="text-xs text-[#4A4A46] mt-1 line-clamp-2">{effectiveSeoDesc}</p>
              </div>
            </div>
          </div>

          {/* Right Sidebar Settings */}
          <div className="xl:col-span-4 space-y-6">
            {/* Publication Status & Scheduling */}
            <div className="bg-white border border-[#E5E5E0] p-5 space-y-4">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                Publishing
              </h3>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled for later</option>
                </select>
              </div>

              {status === 'scheduled' && (
                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                    Schedule Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                  />
                </div>
              )}

              <div className="space-y-2.5 pt-2 border-t border-[#E5E5E0] text-sm">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#3F6212]"
                  />
                  <span>Featured lead story</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTrending}
                    onChange={(e) => setIsTrending(e.target.checked)}
                    className="accent-[#3F6212]"
                  />
                  <span>Highlight in Trending</span>
                </label>
              </div>
            </div>

            {/* Category & Labels */}
            <div className="bg-white border border-[#E5E5E0] p-5 space-y-4">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                Taxonomy
              </h3>
              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-1.5">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B0B0A] mb-2">
                  Labels ({selectedLabelIds.length})
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {labels.map((lbl) => {
                    const active = selectedLabelIds.includes(lbl.id);
                    return (
                      <button
                        key={lbl.id}
                        type="button"
                        onClick={() => toggleLabel(lbl.id)}
                        className={`px-2.5 py-1 text-xs border transition-colors ${
                          active
                            ? 'bg-[#0B0B0A] text-white border-[#0B0B0A]'
                            : 'bg-[#F7F7F4] text-[#4A4A46] border-[#E5E5E0] hover:border-[#0B0B0A]'
                        }`}
                      >
                        {lbl.name}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    placeholder="Add custom label..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddNewLabel()}
                    className="px-2.5 py-1.5 border border-[#E5E5E0] hover:border-[#0B0B0A] text-[#0B0B0A]"
                    aria-label="Add label"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Featured Image Upload */}
            <div className="bg-white border border-[#E5E5E0] p-5 space-y-3">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                Featured Image
              </h3>

              {featuredImageUrl && (
                <div className="relative">
                  <EditorialImage
                    src={featuredImageUrl}
                    alt={imageAlt || title}
                    aspectClass="aspect-[16/9]"
                  />
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => setFeaturedImageUrl('')}
                    className="absolute top-2 right-2 p-1 bg-white/90 border border-[#E5E5E0] text-[#0B0B0A]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <label className="flex items-center justify-center gap-2 py-2.5 px-3 border border-dashed border-[#B5B5AD] bg-[#F7F7F4] text-xs font-medium text-[#0B0B0A] hover:border-[#0B0B0A] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image File'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleFileUpload(e)}
                  className="sr-only"
                />
              </label>

              <input
                type="text"
                value={featuredImageUrl}
                onChange={(e) => setFeaturedImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="w-full px-3 py-2 text-xs bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Descriptive alt text (accessibility & SEO)"
                className="w-full px-3 py-2 text-xs bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
              <input
                type="text"
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                placeholder="Optional photo caption / credit"
                className="w-full px-3 py-2 text-xs bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
            </div>

            {/* Author Details */}
            <div className="bg-white border border-[#E5E5E0] p-5 space-y-3">
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#0B0B0A]">
                Byline
              </h3>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Author name"
                className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="Desk or role"
                className="w-full px-3 py-2 text-sm bg-[#F7F7F4] border border-[#E5E5E0] focus:outline-none focus:border-[#0B0B0A]"
              />
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
