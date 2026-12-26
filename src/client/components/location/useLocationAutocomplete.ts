/** @fileoverview Hook for search-backed location autocomplete. */

import { useEffect, useRef, useState } from 'react';
import { fetchLocationAutocomplete, type LocationAutocompleteOption } from '@/api/locations';

interface UseLocationAutocompleteResult {
  options: LocationAutocompleteOption[];
  isLoading: boolean;
  hasError: boolean;
  lastCompletedQuery: string;
  clearOptions: () => void;
  resetError: () => void;
  search: (query: string) => void;
}

/**
 * Debounces the current query and resolves matching location options, guarding
 * against out-of-order responses so only the latest search result is applied.
 */
export function useLocationAutocomplete(): UseLocationAutocompleteResult {
  const [query, setQuery] = useState('');
  const [searchNonce, setSearchNonce] = useState(0);
  const [options, setOptions] = useState<LocationAutocompleteOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [lastCompletedQuery, setLastCompletedQuery] = useState('');
  const requestIdRef = useRef(0);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) return;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    const timeoutId = window.setTimeout(() => {
      setIsLoading(true);
      setHasError(false);

      fetchLocationAutocomplete(trimmedQuery)
        .then(nextOptions => {
          if (requestIdRef.current !== requestId) return;
          setOptions(nextOptions);
          setLastCompletedQuery(trimmedQuery);
        })
        .catch(() => {
          if (requestIdRef.current !== requestId) return;
          setOptions([]);
          setLastCompletedQuery('');
          setHasError(true);
        })
        .finally(() => {
          if (requestIdRef.current === requestId) setIsLoading(false);
        });
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [query, searchNonce]);

  const clearOptions = () => {
    setOptions([]);
    setIsLoading(false);
    setLastCompletedQuery('');
  };

  const resetError = () => setHasError(false);

  const search = (nextQuery: string) => {
    resetError();

    if (nextQuery.trim().length < 2) {
      clearOptions();
      setQuery(nextQuery);
      return;
    }

    setQuery(nextQuery);
    setSearchNonce(current => current + 1);
  };

  return {
    options,
    isLoading,
    hasError,
    lastCompletedQuery,
    clearOptions,
    resetError,
    search,
  };
}
