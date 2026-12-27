import { ResultsHeader } from '@/components/search/ResultsHeader';
import { FilterRow } from '@/components/search/FilterRow';
import { VideoGrid } from '@/components/search/VideoGrid';
import { useSearchFilters } from '@/lib/hooks/useSearchFilters';
import type { Video, SourceBadge } from '@/lib/types';

interface SearchResultsProps {
    results: Video[];
    availableSources: SourceBadge[];
    loading: boolean;
    isPremium?: boolean;
    latencies?: Record<string, number>;
}

export function SearchResults({
    results,
    availableSources,
    loading,
    isPremium = false,
    latencies = {},
}: SearchResultsProps) {
    const { source, type, language, matches } = useSearchFilters(results, availableSources);

    if (results.length === 0 && !loading) return null;

    return (
        <div className="search-results">
            <ResultsHeader
                loading={loading}
                resultsCount={results.length}
            />

            <div className="result-filters">
                {source.options.length > 0 && <FilterRow kind="source" {...source} />}
                {type.options.length > 0 && <FilterRow kind="type" {...type} />}
                {language.options.length > 0 && <FilterRow kind="language" {...language} />}
            </div>

            {/* Display filtered videos (source, type, and language filters applied) */}
            <VideoGrid
                videos={matches}
                isPremium={isPremium}
                latencies={latencies}
            />
        </div>
    );
}


