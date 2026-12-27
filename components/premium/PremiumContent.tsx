'use client';

import { useState } from 'react';
import { TagManager } from '@/components/home/TagManager';
import { MovieGrid } from '@/components/home/MovieGrid';
import { NoResults } from '@/components/search/NoResults';
import { usePremiumTagManager } from '@/lib/hooks/usePremiumTagManager';
import { usePremiumContent } from '@/lib/hooks/usePremiumContent';
import { usePersonalizedRecommendations } from '@/components/home/hooks/usePersonalizedRecommendations';

interface PremiumContentProps {
    onSearch: (query: string) => void;
    noSources: boolean;
}

export function PremiumContent({ onSearch, noSources }: PremiumContentProps) {
    const {
        tags,
        selectedTag,
        loading: isLoadingTags,
        showTagManager,
        setSelectedTag,
        setShowTagManager,
        handleDeleteTag,
        handleRestoreDefaults,
        handleDragEnd,
    } = usePremiumTagManager(!noSources);

    const {
        movies: recommendMovies,
        loading: recommendLoading,
        hasMore: recommendHasMore,
        hasHistory,
        prefetchRef: recommendPrefetchRef,
        loadMoreRef: recommendLoadMoreRef,
    } = usePersonalizedRecommendations(true);

    const [isRecommendSelected, setIsRecommendSelected] = useState(true);

    const effectiveRecommendSelected = hasHistory && isRecommendSelected;

    // Get the category value from selected tag
    const categoryValue = tags.find(t => t.id === selectedTag)?.value || '';

    const { videos, ...feed } = usePremiumContent(categoryValue, !effectiveRecommendSelected && !noSources);

    const handleRecommendSelect = () => {
        setIsRecommendSelected(true);
    };

    const handleRegularTagSelect = (tagId: string) => {
        setIsRecommendSelected(false);
        setSelectedTag(tagId);
    };

    return (
        <div>
            {(!noSources || hasHistory) && <TagManager
                tags={tags}
                selectedTag={effectiveRecommendSelected ? '' : selectedTag}
                showTagManager={showTagManager}
                isLoadingTags={isLoadingTags}
                onTagSelect={handleRegularTagSelect}
                onTagDelete={handleDeleteTag}
                onToggleManager={() => setShowTagManager(!showTagManager)}
                onRestoreDefaults={handleRestoreDefaults}
                onDragEnd={handleDragEnd}
                recommendTag={hasHistory ? {
                    label: '为你推荐',
                    isSelected: effectiveRecommendSelected,
                    onSelect: handleRecommendSelect,
                } : undefined}
            />}

            {noSources && !effectiveRecommendSelected ? (
                <NoResults isPremium noSources />
            ) : effectiveRecommendSelected ? (
                <MovieGrid
                    isPremium
                    movies={recommendMovies}
                    loading={recommendLoading}
                    hasMore={recommendHasMore}
                    onSearch={onSearch}
                    prefetchRef={recommendPrefetchRef}
                    loadMoreRef={recommendLoadMoreRef}
                />
            ) : (
                <MovieGrid
                    isPremium
                    movies={videos.map(video => ({
                        id: video.source + '-' + video.vod_id,
                        cover: video.vod_pic,
                        title: video.vod_name,
                        category: video.type_name,
                        remarks: video.vod_remarks,
                    }))}
                    {...feed}
                    onSearch={onSearch}
                />
            )}
        </div>
    );
}
