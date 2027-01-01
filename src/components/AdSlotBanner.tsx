import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import type { AdPlacementKey, AdSlot } from '../types/cms';

interface AdSlotBannerProps {
  placementKey: AdPlacementKey;
  className?: string;
  previewOverride?: AdSlot;
}

function buildSandboxedDocument(embedCode: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        min-height: 100%;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      img, iframe { max-width: 100%; height: auto; }
    </style>
  </head>
  <body>
    ${embedCode}
  </body>
</html>`;
}

export function AdSlotBanner({
  placementKey,
  className = '',
  previewOverride,
}: AdSlotBannerProps) {
  const { getAdSlot } = useCms();
  const slot = previewOverride || getAdSlot(placementKey);

  const hasCustomCode = Boolean(slot?.embedCode && slot.embedCode.trim().length > 0);

  const srcDoc = useMemo(() => {
    if (!hasCustomCode || !slot) return '';
    return buildSandboxedDocument(slot.embedCode);
  }, [hasCustomCode, slot]);

  if (!slot || (!slot.enabled && !previewOverride)) {
    return null;
  }

  const maxHeight = Math.min(Math.max(slot.maxHeightPx || 180, 72), 420);
  const isCompact = placementKey === 'below_nav';
  const isSidebar = placementKey === 'sidebar';

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placementKey}
      className={`w-full overflow-hidden ${className}`}
    >
      <div
        className={`w-full border border-[#E5E5E0] bg-[#F7F7F4] ${
          isCompact ? 'px-4 py-2.5' : 'px-4 py-3.5'
        }`}
      >
        <div className="flex items-center justify-between gap-4 mb-2">
          <span className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#70706B]">
            Advertisement
          </span>
          <Link
            to="/advertise"
            className="text-[11px] text-[#70706B] hover:text-[#0B0B0A] transition-colors whitespace-nowrap shrink-0"
          >
            Sponsor slot
          </Link>
        </div>

        {hasCustomCode ? (
          <iframe
            title={`Advertisement — ${slot.name}`}
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
            className="w-full border-0 bg-transparent block"
            style={{ height: `${Math.min(maxHeight, isCompact ? 96 : maxHeight)}px` }}
          />
        ) : (
          <div
            className={`w-full flex ${
              isSidebar
                ? 'flex-col items-start justify-between min-h-[168px]'
                : isCompact
                  ? 'flex-row items-center justify-between gap-4 min-h-[52px]'
                  : 'flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[84px]'
            } border border-dashed border-[#D2D2CA] bg-white px-4 py-3`}
          >
            <div className="min-w-0">
              <p className="font-serif text-sm font-semibold text-[#0B0B0A] leading-snug">
                {slot.name}
              </p>
              <p className="text-xs text-[#70706B] mt-1 leading-relaxed">
                {slot.format === 'native_banner'
                  ? 'Native Banner placement ready for Adsterra or direct sponsor code.'
                  : 'Responsive Banner placement ready for Adsterra or direct sponsor code.'}
              </p>
            </div>
            <Link
              to="/advertise"
              className="text-xs font-medium text-[#3F6212] hover:text-[#0B0B0A] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 decoration-[#84CC16]"
            >
              Partner with us
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
