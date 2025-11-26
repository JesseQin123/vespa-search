import { useState, useCallback, useRef, useEffect } from 'react';
import type { SearchResult, SearchFilters, SearchState } from '@/types';
import { searchApi, handleApiError } from '@/services/api';

const DEFAULT_FILTERS: SearchFilters = {
  content_type: 'all',
  ranking_profile: 'text_search',
  limit: 20,
};

const DEBOUNCE_DELAY = 300;

export function useSearch() {
  const [state, setState] = useState<SearchState>({
    query: '',
    filters: DEFAULT_FILTERS,
    results: [],
    totalCount: 0,
    isLoading: false,
    error: null,
    isSearchActive: false,
  });

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Execute search
  const executeSearch = useCallback(async (query: string, filters: SearchFilters) => {
    if (!query.trim()) {
      setState((prev) => ({
        ...prev,
        results: [],
        totalCount: 0,
        isLoading: false,
        error: null,
        isSearchActive: false,
      }));
      return;
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
      isSearchActive: true,
    }));

    try {
      const response = await searchApi.search(query, filters);
      setState((prev) => ({
        ...prev,
        results: response.hits,
        totalCount: response.total_count,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      // Don't update state if request was aborted
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      setState((prev) => ({
        ...prev,
        results: [],
        totalCount: 0,
        isLoading: false,
        error: handleApiError(error),
      }));
    }
  }, []);

  // Set query with debouncing
  const setQuery = useCallback(
    (query: string) => {
      setState((prev) => ({ ...prev, query }));

      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // If query is empty, clear results immediately
      if (!query.trim()) {
        setState((prev) => ({
          ...prev,
          results: [],
          totalCount: 0,
          isLoading: false,
          error: null,
          isSearchActive: false,
        }));
        return;
      }

      // Debounce search
      debounceTimerRef.current = setTimeout(() => {
        executeSearch(query, state.filters);
      }, DEBOUNCE_DELAY);
    },
    [executeSearch, state.filters]
  );

  // Set filters and re-search
  const setFilters = useCallback(
    (newFilters: Partial<SearchFilters>) => {
      setState((prev) => {
        const updatedFilters = { ...prev.filters, ...newFilters };

        // Trigger search with new filters if there's a query
        if (prev.query.trim()) {
          // Clear existing timer
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
          }
          // Execute search immediately with new filters
          setTimeout(() => executeSearch(prev.query, updatedFilters), 0);
        }

        return { ...prev, filters: updatedFilters };
      });
    },
    [executeSearch]
  );

  // Clear search and return to default view
  const clearSearch = useCallback(() => {
    // Clear any pending timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setState({
      query: '',
      filters: DEFAULT_FILTERS,
      results: [],
      totalCount: 0,
      isLoading: false,
      error: null,
      isSearchActive: false,
    });
  }, []);

  // Retry last search
  const retrySearch = useCallback(() => {
    if (state.query.trim()) {
      executeSearch(state.query, state.filters);
    }
  }, [executeSearch, state.query, state.filters]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // State
    query: state.query,
    filters: state.filters,
    results: state.results,
    totalCount: state.totalCount,
    isLoading: state.isLoading,
    error: state.error,
    isSearchActive: state.isSearchActive,
    // Actions
    setQuery,
    setFilters,
    clearSearch,
    retrySearch,
  };
}
