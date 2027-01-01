import { Link } from 'react-router-dom';
import { formatDate } from '../lib/format';
import type { Article } from '../types/cms';
import { EditorialImage } from './EditorialImage';

interface ArticleCardProps {
  article: Article;
  variant?: 'lead' | 'feature' | 'compact' | 'row';
  indexNumber?: number;
}

export function ArticleCard({ article, variant = 'feature', indexNumber }: ArticleCardProps) {
  const categoryName = article.category?.name || 'Editorial';
  const dateLabel = formatDate(article.publishedAt || article.createdAt);

  if (variant === 'lead') {
    return (
      <article className="group flex flex-col">
        <Link to={`/article/${article.slug}`} className="block">
          <EditorialImage
            src={article.featuredImageUrl}
            alt={article.imageAlt || article.title}
            aspectClass="aspect-[16/9]"
            priority
          />
        </Link>
        <div className="pt-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A4A46]">
            {article.category && (
              <Link
                to={`/category/${article.category.slug}`}
                className="font-semibold text-[#3F6212] hover:text-[#0B0B0A] transition-colors"
              >
                {categoryName}
              </Link>
            )}
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{dateLabel}</span>
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
            {article.isSample && (
              <>
                <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                <span className="text-[#70706B]">Sample</span>
              </>
            )}
          </div>
          <Link to={`/article/${article.slug}`} className="block mt-2.5">
            <h1 className="font-serif text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#0B0B0A] group-hover:text-[#3F6212] transition-colors">
              {article.title}
            </h1>
          </Link>
          <p className="mt-3 text-[15px] sm:text-base text-[#4A4A46] leading-[1.6] max-w-2xl">
            {article.excerpt}
          </p>
          <p className="mt-4 text-xs text-[#70706B]">
            By <span className="font-medium text-[#0B0B0A]">{article.authorName}</span>
            <span aria-hidden="true" className="mx-1.5 text-[#B5B5AD]">—</span>
            {article.authorRole}
          </p>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group py-4 border-b border-[#E5E5E0] last:border-b-0 flex gap-4 items-start">
        {typeof indexNumber === 'number' && (
          <span className="font-serif text-lg font-semibold text-[#84CC16] tabular-nums w-7 shrink-0 leading-tight pt-0.5">
            {String(indexNumber).padStart(2, '0')}.
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-[#70706B]">
            <span className="font-medium text-[#3F6212]">{categoryName}</span>
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min</span>
          </div>
          <Link to={`/article/${article.slug}`} className="block mt-1">
            <h3 className="font-serif text-[17px] font-semibold leading-[1.3] text-[#0B0B0A] group-hover:text-[#3F6212] transition-colors">
              {article.title}
            </h3>
          </Link>
        </div>
      </article>
    );
  }

  if (variant === 'row') {
    return (
      <article className="group py-6 border-b border-[#E5E5E0] last:border-b-0 grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-5 items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
            {article.category ? (
              <Link
                to={`/category/${article.category.slug}`}
                className="font-semibold text-[#3F6212] hover:text-[#0B0B0A] transition-colors"
              >
                {categoryName}
              </Link>
            ) : (
              <span className="font-semibold text-[#3F6212]">{categoryName}</span>
            )}
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{dateLabel}</span>
            <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
            {article.isSample && (
              <>
                <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
                <span>Sample</span>
              </>
            )}
          </div>
          <Link to={`/article/${article.slug}`} className="block mt-2">
            <h3 className="font-serif text-xl sm:text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#0B0B0A] group-hover:text-[#3F6212] transition-colors">
              {article.title}
            </h3>
          </Link>
          <p className="mt-2 text-sm text-[#4A4A46] leading-[1.6] line-clamp-2 max-w-2xl">
            {article.excerpt}
          </p>
        </div>
        <Link to={`/article/${article.slug}`} className="block w-full order-first sm:order-last">
          <EditorialImage
            src={article.featuredImageUrl}
            alt={article.imageAlt || article.title}
            aspectClass="aspect-[4/3]"
          />
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex flex-col h-full">
      <Link to={`/article/${article.slug}`} className="block">
        <EditorialImage
          src={article.featuredImageUrl}
          alt={article.imageAlt || article.title}
          aspectClass="aspect-[4/3]"
        />
      </Link>
      <div className="pt-4 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#70706B]">
          {article.category ? (
            <Link
              to={`/category/${article.category.slug}`}
              className="font-semibold text-[#3F6212] hover:text-[#0B0B0A] transition-colors"
            >
              {categoryName}
            </Link>
          ) : (
            <span className="font-semibold text-[#3F6212]">{categoryName}</span>
          )}
          <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
          <span className="tabular-nums">{dateLabel}</span>
          <span aria-hidden="true" className="text-[#B5B5AD]">·</span>
          <span className="tabular-nums">{article.readTimeMinutes} min</span>
        </div>
        <Link to={`/article/${article.slug}`} className="block mt-2">
          <h3 className="font-serif text-[20px] font-semibold leading-[1.26] tracking-[-0.015em] text-[#0B0B0A] group-hover:text-[#3F6212] transition-colors">
            {article.title}
          </h3>
        </Link>
        <p className="mt-2 text-sm text-[#4A4A46] leading-[1.6] line-clamp-2 flex-1">
          {article.excerpt}
        </p>
      </div>
    </article>
  );
}
