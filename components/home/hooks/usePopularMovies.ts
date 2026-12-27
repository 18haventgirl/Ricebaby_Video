import { useEffect, useState } from 'react';
import { useInfiniteScroll } from '@/lib/hooks/useInfiniteScroll';

export interface DoubanMovie {
  id: string;
  title: string;
  cover: string;
  rate: string;
  url: string;
}

const PAGE_LIMIT = 20;

export function usePopularMovies(tag: string, type: 'movie' | 'tv') {
  const [{ movies, hasMore }, setFeed] = useState<{ movies: DoubanMovie[]; hasMore: boolean }>({ movies: [], hasMore: false });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!tag) return;
    const controller = new AbortController();
    const params = new URLSearchParams({
      type, tag, page_limit: String(PAGE_LIMIT), page_start: String(page * PAGE_LIMIT),
    });

    async function load() {
      try {
        const response = await fetch('/api/douban/recommend?' + params, { signal: controller.signal });
        if (!response.ok) throw new Error('Recommendations unavailable');
        const data = await response.json();
        if (!Array.isArray(data.subjects)) throw new Error('Invalid response');
        if (controller.signal.aborted) return;
        const batch: DoubanMovie[] = data.subjects;
        setFeed(({ movies: previous }) => {
          const seen = new Map(previous.map(movie => [movie.id, movie]));
          for (const movie of batch) seen.set(movie.id, movie);
          return {
            movies: Array.from(seen.values()),
            hasMore: batch.length === PAGE_LIMIT && seen.size > previous.length,
          };
        });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [type, tag, page, attempt]);

  const { prefetchRef, loadMoreRef } = useInfiniteScroll({
    hasMore: hasMore && !failed,
    loading,
    page,
    onLoadMore: nextPage => {
      setLoading(true);
      setPage(nextPage);
    },
  });

  function retry() {
    setLoading(true);
    setFailed(false);
    setAttempt(n => n + 1);
  }
  return { movies, loading, hasMore, prefetchRef, loadMoreRef, failed, retry };
}
