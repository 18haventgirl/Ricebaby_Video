import { useCallback } from 'react';
import { PAGE_LIMIT, useCatalogPages } from './useCatalogPages';
import { settingsStore } from '@/lib/store/settings-store';

interface PremiumVideo {
    vod_id: string | number;
    vod_name: string;
    vod_pic?: string;
    vod_remarks?: string;
    type_name?: string;
    source: string;
}

const videoId = (video: PremiumVideo) => video.source + '-' + video.vod_id;

export function usePremiumContent(categoryValue: string, enabled: boolean) {
    const fetchPage = useCallback(async (page: number, signal: AbortSignal): Promise<PremiumVideo[]> => {
        const sources = settingsStore.getSettings().premiumSources.filter(source => source.enabled !== false);
        if (!sources.length) return [];
        const response = await fetch('/api/premium/category', {
            method: 'POST', signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sources, category: categoryValue, page: String(page + 1), limit: String(PAGE_LIMIT),
            }),
        });
        if (!response.ok) throw new Error('Category unavailable');
        const data = await response.json();
        if (!Array.isArray(data.videos)) throw new Error('Invalid category response');
        return data.videos;
    }, [categoryValue]);

    const { movies: videos, ...feed } = useCatalogPages(enabled ? fetchPage : null, videoId);
    return { videos, ...feed };
}
