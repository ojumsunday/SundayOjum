import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';
import { useAdAuthStatus } from './useAdAuthStatus';

interface AdsterraNativeBannerProps {
  className?: string;
}

function hasRenderedCreative(el: HTMLElement | null): boolean {
  if (!el) return false;

  const containerRect = el.getBoundingClientRect();
  if (containerRect.height > 10 && containerRect.width > 10) {
    if (el.children.length > 0 || (el.textContent && el.textContent.trim().length > 0)) {
      return true;
    }
  }

  const mediaNodes = el.querySelectorAll('iframe, img, ins, a, object, embed');
  for (let i = 0; i < mediaNodes.length; i++) {
    const node = mediaNodes[i];
    const rect = node.getBoundingClientRect();
    const attrW = parseFloat(node.getAttribute('width') || '0');
    const attrH = parseFloat(node.getAttribute('height') || '0');
    const w = Math.max(rect.width, Number.isNaN(attrW) ? 0 : attrW);
    const h = Math.max(rect.height, Number.isNaN(attrH) ? 0 : attrH);
    if (w > 10 && h > 10) {
      return true;
    }
  }

  return false;
}

/**
 * Adsterra Native Banner integration using the fixed container ID required by the script.
 * Waits for Supabase auth initialization and never renders or loads scripts when an
 * authenticated session exists or on private routes. Keeps the container mounted for
 * unauthenticated public readers while occupying zero visual chrome until visible
 * creative content arrives.
 */
export function AdsterraNativeBanner({ className = '' }: AdsterraNativeBannerProps) {
  const { pathname } = useLocation();
  const { isAuthReady, hasAuthenticatedSession } = useAdAuthStatus();
  const wrapperRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prevPathnameRef = useRef<string | null>(null);
  const [hasAd, setHasAd] = useState(false);

  const isPrivate = isPrivateRoute(pathname);
  const canLoadAd = !isPrivate && isAuthReady && !hasAuthenticatedSession;

  useEffect(() => {
    if (!canLoadAd) {
      setHasAd(false);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let injectedScript: HTMLScriptElement | null = null;

    // Clear stale DOM injected for a previous article route before reloading.
    if (prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      container.replaceChildren();
    }
    prevPathnameRef.current = pathname;

    setHasAd(hasRenderedCreative(container));

    const checkAndReveal = () => {
      if (!disposed && hasRenderedCreative(container)) {
        setHasAd(true);
      }
    };

    // Watch continuously while mounted so slow network responses still reveal the ad cleanly.
    const observer = new MutationObserver(checkAndReveal);
    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(checkAndReveal) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    }

    // Periodically check dimensions in case an embedded creative resizes without DOM mutations.
    const checks = [1500, 4000, 8000, 15000, 25000];
    const timers = checks.map((delay) => window.setTimeout(checkAndReveal, delay));

    // Defer injection by one macrotask so React 19 StrictMode's immediate unmount/remount
    // cancels the first request instead of firing duplicate script fetches.
    const injectTimer = window.setTimeout(() => {
      if (disposed || !container.parentNode) return;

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

      injectedScript = script;
      container.parentNode.insertBefore(script, container);
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(injectTimer);
      observer.disconnect();
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      timers.forEach((t) => window.clearTimeout(t));
      if (injectedScript && injectedScript.parentNode) {
        injectedScript.remove();
      }
    };
  }, [canLoadAd, pathname]);

  if (!canLoadAd) return null;

  return (
    <aside
      ref={wrapperRef}
      aria-label="Advertisement"
      aria-hidden={!hasAd}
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
