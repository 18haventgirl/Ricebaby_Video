import { useCallback } from 'react';
import { PAGE_LIMIT, useCatalogPages } from '@/lib/hooks/useCatalogPages';

export interface DoubanMovie {
  id: string;
  title: string;
  cover: string;
  rate: string;
  url: string;
}

const movieId = (movie: DoubanMovie) => movie.id;

export function usePopularMovies(tag: string, type: 'movie' | 'tv') {
  const fetchPage = useCallback(async (page: number, signal: AbortSignal): Promise<DoubanMovie[]> => {
    const params = new URLSearchParams({
      type, tag, page_limit: String(PAGE_LIMIT), page_start: String(page * PAGE_LIMIT),
    });
    const response = await fetch('/api/douban/recommend?' + params, { signal });
    if (!response.ok) throw new Error('Recommendations unavailable');
    const data = await response.json();
    if (!Array.isArray(data.subjects)) throw new Error('Invalid response');
    return data.subjects;
  }, [tag, type]);

  return useCatalogPages(tag ? fetchPage : null, movieId);
}
