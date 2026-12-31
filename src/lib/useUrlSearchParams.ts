'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

const URL_CHANGE_EVENT = 'kl-url-search-change';

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener);
  window.addEventListener(URL_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener('popstate', listener);
    window.removeEventListener(URL_CHANGE_EVENT, listener);
  };
}

function getClientSearch(): string {
  return window.location.search;
}

function getServerSearch(): string {
  return '';
}

/**
 * Reads and updates URL query params WITHOUT calling `useSearchParams()`,
 * so Next.js prerenders the full Study Hub & Internships lists straight into
 * the initial HTML (zero "Loading…" flash on slow mobile connections) and updates
 * filters instantaneously with `history.replaceState`.
 */
export function useUrlSearchParams(basePath: string) {
  const search = useSyncExternalStore(subscribe, getClientSearch, getServerSearch);
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === 'all' || value === '0') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const qs = next.toString();
      const target = qs ? `${basePath}?${qs}` : basePath;
      window.history.replaceState(null, '', target);
      window.dispatchEvent(new Event(URL_CHANGE_EVENT));
    },
    [basePath]
  );

  const clearParams = useCallback(() => {
    window.history.replaceState(null, '', basePath);
    window.dispatchEvent(new Event(URL_CHANGE_EVENT));
  }, [basePath]);

  return { params, updateParams, clearParams };
}
