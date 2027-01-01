import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';

interface AdsterraNativeBannerProps {
  className?: string;
}

function hasRenderedCreative(el: HTMLElement | null): boolean {
  if (!el) return false;
  if (el.children.length > 0) return true;
  if (el.textContent && el.textContent.trim().length > 0) return true;
  return el.getBoundingClientRect().height > 4;
}

/**
 * Adsterra Native Banner integration using the fixed container ID required by the script.
 * Keeps the container mounted (never display:none) while silently occupying zero visual chrome
 * until creative content actually arrives, avoiding hiding slow-loading ads or showing empty boxes.
 */
export function AdsterraNativeBanner({ className = '' }: AdsterraNativeBannerProps) {
  const { pathname } = useLocation();
  const wrapperRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasAd, setHasAd] = useState(false);

  const isPrivate = isPrivateRoute(pathname);

  useEffect(() => {
    if (isPrivate) return;
    const container = containerRef.current;
    if (!container) return;

    setHasAd(hasRenderedCreative(container));

    // Watch continuously while mounted so slow network responses still reveal the ad cleanly.
    const observer = new MutationObserver(() => {
      if (hasRenderedCreative(container)) {
        setHasAd(true);
      }
    });
    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });

    // Periodically check height in case the ad renders via iframe resize.
    const checks = [1500, 4000, 8000, 15000, 25000];
    const timers = checks.map((delay) =>
      window.setTimeout(() => {
        if (hasRenderedCreative(container)) {
          setHasAd(true);
        }
      }, delay)
    );

    // Replace any stale loader script from a previous SPA article route so the script
    // always binds cleanly to the current container without leaving duplicate script tags.
    const existingScript = document.querySelector(
      `script[data-adsterra-id="${ADSTERRA_UNITS.nativeBanner.id}"]`
    );
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = ADSTERRA_UNITS.nativeBanner.src;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-adsterra-id', ADSTERRA_UNITS.nativeBanner.id);
    script.onerror = () => {
      // Leave wrapper unstyled/collapsed if blocked or unreachable.
    };

    // Place the script right before the container in DOM order, matching Adsterra's snippet.
    container.parentNode?.insertBefore(script, container);

    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      const activeScript = document.querySelector(
        `script[data-adsterra-id="${ADSTERRA_UNITS.nativeBanner.id}"]`
      );
      if (activeScript) {
        activeScript.remove();
      }
    };
  }, [isPrivate, pathname]);

  if (isPrivate) return null;

  return (
    <aside
      ref={wrapperRef}
      aria-label="Advertisement"
      data-ad-unit="adsterra-native-banner"
      className={`w-full max-w-full overflow-hidden ${
        hasAd ? `border border-[#E5E5E0] bg-[#F7F7F4] p-4 ${className}` : ''
      }`}
    >
      {hasAd && (
        <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#70706B] mb-2.5">
          Advertisement
        </p>
      )}
      <div
        ref={containerRef}
        id={ADSTERRA_UNITS.nativeBanner.containerId}
        className="w-full max-w-full overflow-hidden"
      />
    </aside>
  );
}
