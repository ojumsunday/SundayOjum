import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export interface AdAuthStatus {
  isAuthReady: boolean;
  hasAuthenticatedSession: boolean;
}

const listeners = new Set<(state: AdAuthStatus) => void>();

let initialized = false;
let authVersion = 0;
let currentState: AdAuthStatus =
  isSupabaseConfigured && supabase
    ? { isAuthReady: false, hasAuthenticatedSession: false }
    : { isAuthReady: true, hasAuthenticatedSession: false };

function setAuthState(next: AdAuthStatus): void {
  if (
    currentState.isAuthReady === next.isAuthReady &&
    currentState.hasAuthenticatedSession === next.hasAuthenticatedSession
  ) {
    return;
  }
  currentState = next;
  listeners.forEach((listener) => listener(currentState));
}

function checkSession(): void {
  if (!isSupabaseConfigured || !supabase) {
    setAuthState({ isAuthReady: true, hasAuthenticatedSession: false });
    return;
  }

  const requestVersion = ++authVersion;

  supabase.auth
    .getSession()
    .then(({ data, error }) => {
      // Avoid overwriting a newer auth event or session check that completed while pending.
      if (requestVersion !== authVersion) return;

      if (error) {
        // Fail closed if session status cannot be verified.
        setAuthState({
          isAuthReady: true,
          hasAuthenticatedSession: true,
        });
        return;
      }

      setAuthState({
        isAuthReady: true,
        hasAuthenticatedSession: Boolean(data.session),
      });
    })
    .catch(() => {
      if (requestVersion !== authVersion) return;
      // Fail closed if the session check rejects unexpectedly.
      setAuthState({
        isAuthReady: true,
        hasAuthenticatedSession: true,
      });
    });
}

/**
 * Lazily initializes a single Supabase auth session check and auth state subscription
 * shared by all ad components so React 19 StrictMode and route changes never trigger
 * duplicate getSession() calls or duplicate auth listeners. Also re-verifies session
 * state if a public page is restored from browser bfcache.
 */
function ensureAuthInitialized(): void {
  if (initialized) return;
  initialized = true;

  if (!isSupabaseConfigured || !supabase) {
    setAuthState({ isAuthReady: true, hasAuthenticatedSession: false });
    return;
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    authVersion += 1;
    setAuthState({
      isAuthReady: true,
      hasAuthenticatedSession: Boolean(session),
    });
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        checkSession();
      }
    });
  }

  checkSession();
}

export function useAdAuthStatus(): AdAuthStatus {
  const [state, setState] = useState<AdAuthStatus>(() => currentState);

  useEffect(() => {
    ensureAuthInitialized();
    setState(currentState);

    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return state;
}
