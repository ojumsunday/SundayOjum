import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';
import { useAdAuthStatus } from './useAdAuthStatus';

const loadedScriptIds = new Set<string>();
let isolationReloadTriggered = false;

export function hasLoadedGlobalAdsterraScripts(): boolean {
  if (loadedScriptIds.size > 0) return true;
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector(`script[data-adsterra-id="${ADSTERRA_UNITS.popunder.id}"]`) ||
      document.querySelector(`script[data-adsterra-id="${ADSTERRA_UNITS.socialBar.id}"]`) ||
      document.querySelector(`script[data-adsterra-id="${ADSTERRA_UNITS.nativeBanner.id}"]`)
  );
}

function triggerCleanReloadOnce(): void {
  if (isolationReloadTriggered || typeof window === 'undefined') return;
  isolationReloadTriggered = true;
  window.location.replace(window.location.href);
}

function injectGlobalScriptOnce(id: string, src: string): void {
  if (typeof document === 'undefined') return;
  if (loadedScriptIds.has(id)) return;
  if (
    document.querySelector(`script[data-adsterra-id="${id}"]`) ||
    document.querySelector(`script[src="${src}"]`)
  ) {
    loadedScriptIds.add(id);
    return;
  }

  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.setAttribute('data-cfasync', 'false');
  script.setAttribute('data-adsterra-id', id);
  script.onerror = () => {
    // Keep id in loadedScriptIds to avoid retry loops when blocked by extensions or network errors.
  };

  loadedScriptIds.add(id);
  document.body.appendChild(script);
}

/**
 * Loads Adsterra Popunder and Social Bar once per page load on eligible public routes
 * only after Supabase auth initialization completes with no authenticated session.
 * If an authenticated session appears after ad scripts were already loaded in this
 * document, performs a single clean reload so global ad listeners cannot remain active.
 */
export function AdsterraGlobalScripts() {
  const { pathname } = useLocation();
  const { isAuthReady, hasAuthenticatedSession } = useAdAuthStatus();

  useEffect(() => {
    if (isPrivateRoute(pathname) || !isAuthReady) return;

    if (hasAuthenticatedSession) {
      if (hasLoadedGlobalAdsterraScripts()) {
        triggerCleanReloadOnce();
      }
      return;
    }

    injectGlobalScriptOnce(ADSTERRA_UNITS.popunder.id, ADSTERRA_UNITS.popunder.src);
    injectGlobalScriptOnce(ADSTERRA_UNITS.socialBar.id, ADSTERRA_UNITS.socialBar.src);
  }, [pathname, isAuthReady, hasAuthenticatedSession]);

  return null;
}

/**
 * Ensures entering /admin after public ad scripts were loaded triggers at most one
 * clean document reload so Popunder and Social Bar listeners cannot remain active.
 * Safe against reload loops because fresh /admin loads have no loaded ad scripts.
 */
export function AdminAdIsolationGuard() {
  const { pathname } = useLocation();

  useEffect(() => {
    const enforceIsolation = () => {
      if (isPrivateRoute(pathname) && hasLoadedGlobalAdsterraScripts()) {
        triggerCleanReloadOnce();
      }
    };

    enforceIsolation();
    window.addEventListener('pageshow', enforceIsolation);

    return () => {
      window.removeEventListener('pageshow', enforceIsolation);
    };
  }, [pathname]);

  return null;
}
