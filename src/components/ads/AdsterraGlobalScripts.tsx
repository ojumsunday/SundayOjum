import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';

const loadedScriptIds = new Set<string>();

export function hasLoadedGlobalAdsterraScripts(): boolean {
  if (loadedScriptIds.size > 0) return true;
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector(`script[data-adsterra-id="${ADSTERRA_UNITS.popunder.id}"]`) ||
      document.querySelector(`script[data-adsterra-id="${ADSTERRA_UNITS.socialBar.id}"]`)
  );
}

function injectGlobalScriptOnce(id: string, src: string): void {
  if (typeof document === 'undefined') return;
  if (loadedScriptIds.has(id)) return;
  if (document.querySelector(`script[data-adsterra-id="${id}"]`)) {
    loadedScriptIds.add(id);
    return;
  }

  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.setAttribute('data-cfasync', 'false');
  script.setAttribute('data-adsterra-id', id);
  script.onerror = () => {
    // Do not break page execution if an ad blocker or network blocks the script.
  };

  loadedScriptIds.add(id);
  document.body.appendChild(script);
}

/**
 * Loads Adsterra Popunder and Social Bar once per page load on public routes only.
 * Guards prevent duplicate injection across React 19 StrictMode and route changes.
 */
export function AdsterraGlobalScripts() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (isPrivateRoute(pathname)) return;

    injectGlobalScriptOnce(ADSTERRA_UNITS.popunder.id, ADSTERRA_UNITS.popunder.src);
    injectGlobalScriptOnce(ADSTERRA_UNITS.socialBar.id, ADSTERRA_UNITS.socialBar.src);
  }, [pathname]);

  return null;
}

/**
 * Ensures entering /admin after public ad scripts were loaded triggers a clean
 * document reload so Popunder and Social Bar listeners cannot remain active.
 */
export function AdminAdIsolationGuard() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (isPrivateRoute(pathname) && hasLoadedGlobalAdsterraScripts()) {
      window.location.replace(window.location.href);
    }
  }, [pathname]);

  return null;
}
