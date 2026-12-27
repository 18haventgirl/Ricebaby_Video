import { useState, useRef, useEffect, useCallback, useMemo, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSearchCache } from '@/lib/hooks/useSearchCache';
import { useParallelSearch } from '@/lib/hooks/useParallelSearch';
import { useSubscriptionSync } from '@/lib/hooks/useSubscriptionSync';
import { settingsStore, type SortOption } from '@/lib/store/settings-store';
import { userSourcesStore } from '@/lib/store/user-sources-store';

function subscribeSources(onChange: () => void) {
    const unsubscribeSettings = settingsStore.subscribe(onChange);
    const unsubscribePersonal = userSourcesStore.subscribe(onChange);
    return () => {
        unsubscribeSettings();
        unsubscribePersonal();
    };
}

function getSearchSources() {
    const sources = settingsStore.getSettings().sources.filter(source => source.enabled);
    const ids = new Set(sources.map(source => source.id));
    for (const source of userSourcesStore.getSources()) {
        if (source.enabled !== false && !ids.has(source.id)) {
            sources.push(source);
            ids.add(source.id);
        }
    }
    return sources;
}

function hasNoSources() {
    return getSearchSources().length === 0;
}

export function useHomePage() {
    useSubscriptionSync();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { loadFromCache, saveToCache } = useSearchCache();
    const hasLoadedCache = useRef(false);
    const hasSearchedWithSourcesRef = useRef(false);
    const isInitialCacheLoad = useRef(false);

    const noSources = useSyncExternalStore(subscribeSources, hasNoSources, () => false);
    const [query, setQuery] = useState(() => searchParams.get('q')?.trim() || '');
    const hasSearched = !!query;
    const [currentSortBy, setCurrentSortBy] = useState<SortOption>('default');

    const onUrlUpdate = useCallback((q: string) => {
        router.replace(`/?q=${encodeURIComponent(q)}`, { scroll: false });
    }, [router]);

    // Search stream hook
    const {
        loading,
        searchIssue,
        results,
        availableSources,
        completedSources,
        totalSources,
        performSearch,
        resetSearch,
        cancelSearch,
        loadCachedResults,
        applySorting,
        loadMore,
        hasMore,
        loadingMore,
    } = useParallelSearch(onUrlUpdate, saveToCache);

    // Resolve cached result IDs using current settings. Never store source URLs in the result cache.
    const sourceUrls = useMemo(() => {
        if (!availableSources.length) return [];
        const ids = new Set(availableSources.map(source => source.id));
        return getSearchSources()
            .filter(source => ids.has(source.id) && /^https?:\/\//i.test(source.baseUrl))
            .map(({ id, baseUrl }) => ({ id, baseUrl }));
    }, [availableSources]);

    const executeSearch = useCallback((searchQuery: string) => {
        if (!searchQuery.trim()) return false;

        const allSources = getSearchSources();
        if (allSources.length === 0) {
            return false;
        }

        performSearch(searchQuery, allSources, settingsStore.getSettings().sortBy);
        hasSearchedWithSourcesRef.current = true;
        return true;
    }, [performSearch]);

    // Re-sort results when sort preference changes
    useEffect(() => {
        // Skip re-sorting if this is a load from cache, to preserve the "remembered" position
        // Only re-sort if the user explicitly changes the sortBy option later
        if (hasSearched && results.length > 0 && !isInitialCacheLoad.current) {
            applySorting(currentSortBy);
        }
    }, [currentSortBy, applySorting, hasSearched, results.length]);

    // Load sort preference on mount and subscribe to changes
    useEffect(() => {
        const updateSettings = () => {
            const settings = settingsStore.getSettings();

            // Update sort preference
            if (settings.sortBy !== currentSortBy) {
                setCurrentSortBy(settings.sortBy);
            }

            // Check if we need to re-trigger search due to new sources being loaded
            // This fixes the issue where initial visit has 0 sources, then sources are loaded async
            // but the search (or lack thereof) is already stuck with empty sources.

            // If we have a query, and we haven't searched with sources yet,
            // and we suddenly have sources, trigger the search.
            if (hasLoadedCache.current && query && !noSources && !hasSearchedWithSourcesRef.current && !loading) {
                executeSearch(query);
            }
        };

        // Initial load
        updateSettings();

        // Subscribe to changes
        const unsubscribe = settingsStore.subscribe(updateSettings);
        return () => unsubscribe();
    }, [query, loading, executeSearch, currentSortBy, noSources]);

    const handleSearch = useCallback((searchQuery: string) => {
        if (!searchQuery.trim()) return;

        // Clear scroll position for this search query to ensure we start at the top on a fresh search
        const scrollKey = `scroll-pos:/?q=${encodeURIComponent(searchQuery)}`;
        sessionStorage.removeItem(scrollKey);

        // Reset cache load flag for new search
        isInitialCacheLoad.current = false;

        setQuery(searchQuery);
        if (!executeSearch(searchQuery)) {
            hasSearchedWithSourcesRef.current = false;
            resetSearch();
            onUrlUpdate(searchQuery);
        }
    }, [executeSearch, onUrlUpdate, resetSearch]);

    // Load cached results on mount
    useEffect(() => {
        if (hasLoadedCache.current) return;
        hasLoadedCache.current = true;

        const urlQuery = searchParams.get('q')?.trim();
        const cached = loadFromCache();

        if (urlQuery) {
            if (cached && cached.query === urlQuery && cached.results.length > 0) {
                isInitialCacheLoad.current = true;
                loadCachedResults(cached.results, cached.availableSources);
                hasSearchedWithSourcesRef.current = true;
            } else {
                executeSearch(urlQuery);
            }
        }
    }, [searchParams, loadFromCache, loadCachedResults, executeSearch]);

    const handleCancelSearch = useCallback(() => {
        cancelSearch();
    }, [cancelSearch]);

    const handleReset = useCallback(() => {
        setQuery('');
        hasSearchedWithSourcesRef.current = false;
        resetSearch();
        router.replace('/', { scroll: false });
    }, [resetSearch, router]);

    return {
        query,
        hasSearched,
        noSources,
        sourceUrls,
        loading,
        searchIssue,
        results,
        availableSources,
        completedSources,
        totalSources,
        handleSearch,
        handleReset,
        handleCancelSearch,
        loadMore,
        hasMore,
        loadingMore,
    };
}
