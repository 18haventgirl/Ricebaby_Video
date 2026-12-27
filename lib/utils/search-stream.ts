import type { Video } from '@/lib/types';
import { getSourceName } from '@/lib/utils/source-names';
import { calculateRelevanceScore, hasMinimumMatch } from '@/lib/utils/search';
import { settingsStore } from '@/lib/store/settings-store';

type StreamVideo = Video & { vod_class?: string; sourceDisplayName?: string };

/**
 * Check if a video's category matches any blocked keyword.
 */
function isCategoryBlocked(video: StreamVideo, blockedCategories: string[]): boolean {
    if (blockedCategories.length === 0) return false;
    const typeName = (video.type_name || video.vod_class || '').toLowerCase();
    return blockedCategories.some(cat => typeName.includes(cat.toLowerCase()));
}

interface StreamHandlerParams {
    reader: ReadableStreamDefaultReader<Uint8Array>;
    onStart: (totalSources: number) => void;
    onVideos: (videos: Video[], source: string) => void;
    onProgress: (completedSources: number, totalVideosFound: number) => void;
    onComplete: () => void;
    onError: (message: string) => void;
    onPageInfo?: (maxPageCount: number) => void;
    currentQuery: string;
}

export async function processSearchStream({
    reader,
    onStart,
    onVideos,
    onProgress,
    onComplete,
    onError,
    onPageInfo,
    currentQuery,
}: StreamHandlerParams) {
    const decoder = new TextDecoder();
    let buffer = '';
    let timeoutId: NodeJS.Timeout | null = null;
    // Allow slower sources to reach the API's 20-second deadline before giving up.
    const resetTimeout = () => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            void reader.cancel().catch(() => {});
        }, 25000);
    };

    try {
        resetTimeout();
        const blockedCategories = settingsStore.getSettings().blockedCategories;

        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                // Only a complete event may publish this batch to the search cache.
                onError('Search stream ended before completion');
                return;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (!line.startsWith('data: ')) continue;

                try {
                    const data = JSON.parse(line.slice(6));

                    if (data.type === 'start') {
                        onStart(data.totalSources);
                        resetTimeout();
                    } else if (data.type === 'videos') {
                        const newVideos: Video[] = data.videos
                            .filter((video: StreamVideo) => hasMinimumMatch(video.vod_name, currentQuery))
                            .filter((video: StreamVideo) => !isCategoryBlocked(video, blockedCategories))
                            .map((video: StreamVideo) => ({
                                ...video,
                                sourceName: video.sourceDisplayName || getSourceName(video.source),
                                isNew: true,
                                relevanceScore: calculateRelevanceScore(video, currentQuery),
                            }));
                        onVideos(newVideos, data.source);
                        if (data.pagecount && onPageInfo) {
                            onPageInfo(data.pagecount);
                        }
                        resetTimeout();
                    } else if (data.type === 'progress') {
                        onProgress(data.completedSources, data.totalVideosFound);
                        resetTimeout();
                    } else if (data.type === 'complete') {
                        if (data.maxPageCount && onPageInfo) {
                            onPageInfo(data.maxPageCount);
                        }
                        onComplete();
                        return;
                    } else if (data.type === 'error') {
                        onError(data.message);
                        return;
                    }
                } catch (error) {
                    console.error('Error parsing stream data:', error);
                }
            }
        }
    } finally {
        if (timeoutId) clearTimeout(timeoutId);
        reader.releaseLock();
    }
}
