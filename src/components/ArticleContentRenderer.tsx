import React from 'react';
import { sanitizeHref } from '../lib/format';
import { AdSlotBanner } from './AdSlotBanner';

interface ArticleContentRendererProps {
  content: string;
  showInlineAd?: boolean;
}

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-[#0B0B0A]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="font-mono text-[0.875em] px-1.5 py-0.5 bg-[#F7F7F4] border border-[#E5E5E0] text-[#0B0B0A]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const href = sanitizeHref(linkMatch[2]);
        const isExternal = href.startsWith('http');
        parts.push(
          <a
            key={key++}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="text-[#0B0B0A] underline decoration-[#84CC16] decoration-[1.5px] underline-offset-4 hover:text-[#3F6212] transition-colors"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function ArticleContentRenderer({
  content,
  showInlineAd = true,
}: ArticleContentRendererProps) {
  const blocks = content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  let paragraphCount = 0;
  let adInserted = false;

  const elements: React.ReactNode[] = [];

  blocks.forEach((block, index) => {
    if (block === '---' || block === '***') {
      elements.push(<hr key={`hr-${index}`} className="my-10 border-t border-[#E5E5E0]" />);
      return;
    }

    if (block.startsWith('### ')) {
      elements.push(
        <h3
          key={`h3-${index}`}
          className="font-serif text-xl sm:text-2xl font-semibold text-[#0B0B0A] mt-9 mb-3 leading-[1.25] tracking-[-0.015em]"
        >
          {renderInline(block.slice(4))}
        </h3>
      );
      return;
    }

    if (block.startsWith('## ')) {
      elements.push(
        <h2
          key={`h2-${index}`}
          className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0B0B0A] mt-11 mb-4 leading-[1.2] tracking-[-0.02em]"
        >
          {renderInline(block.slice(3))}
        </h2>
      );
      return;
    }

    if (block.startsWith('> ')) {
      const quoteText = block
        .split('\n')
        .map((line) => line.replace(/^>\s?/, ''))
        .join(' ');
      elements.push(
        <blockquote
          key={`bq-${index}`}
          className="my-9 py-6 border-y border-[#E5E5E0] font-serif italic text-[22px] sm:text-[25px] leading-[1.4] text-[#0B0B0A]"
        >
          {renderInline(quoteText)}
        </blockquote>
      );
      return;
    }

    const lines = block.split('\n');
    const isUnorderedList = lines.every((l) => /^[-*]\s+/.test(l));
    if (isUnorderedList) {
      elements.push(
        <ul
          key={`ul-${index}`}
          className="my-6 space-y-2.5 pl-5 list-disc marker:text-[#84CC16] text-[16px] sm:text-[17px] leading-[1.7] text-[#2A2A27]"
        >
          {lines.map((line, li) => (
            <li key={li}>{renderInline(line.replace(/^[-*]\s+/, ''))}</li>
          ))}
        </ul>
      );
      return;
    }

    const isOrderedList = lines.every((l) => /^\d+\.\s+/.test(l));
    if (isOrderedList) {
      elements.push(
        <ol
          key={`ol-${index}`}
          className="my-6 space-y-2.5 pl-5 list-decimal marker:text-[#3F6212] marker:font-semibold text-[16px] sm:text-[17px] leading-[1.7] text-[#2A2A27]"
        >
          {lines.map((line, li) => (
            <li key={li}>{renderInline(line.replace(/^\d+\.\s+/, ''))}</li>
          ))}
        </ol>
      );
      return;
    }

    const isFirstParagraph = paragraphCount === 0;
    paragraphCount += 1;

    elements.push(
      <p
        key={`p-${index}`}
        className={`mb-6 text-[16px] sm:text-[17px] leading-[1.78] text-[#232320] ${
          isFirstParagraph ? 'editorial-dropcap' : ''
        }`}
      >
        {renderInline(block)}
      </p>
    );

    if (showInlineAd && !adInserted && paragraphCount === 3) {
      adInserted = true;
      elements.push(
        <div key={`ad-inline-${index}`} className="my-8">
          <AdSlotBanner placementKey="article_in_content" />
        </div>
      );
    }
  });

  return <div className="max-w-[68ch]">{elements}</div>;
}
