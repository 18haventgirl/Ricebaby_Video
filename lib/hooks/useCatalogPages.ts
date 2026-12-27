import { useEffect, useMemo, useState } from 'react';
import { useInfiniteScroll } from './useInfiniteScroll';

export const PAGE_LIMIT = 20;

type FetchPage<T> = (index: number, signal: AbortSignal) => Promise<T[]>;

interface Request<T> {
  fetchPage: FetchPage<T> | null;
  page: number;
}

// The loader changes with the selected category. Keep the committed list in place
// until its replacement is ready, and never append an old request to a new list.
export function useCatalogPages<T>(fetchPage: FetchPage<T> | null, getId: (entry: T) => string) {
  const [cursor, setCursor] = useState<Request<T> | null>(null);
  const request = useMemo(() => ({
    fetchPage,
    page: cursor?.fetchPage === fetchPage ? cursor.page : 0,
  }), [fetchPage, cursor]);

  const [feed, setFeed] = useState<{
    request: Request<T> | null;
    movies: T[];
    hasMore: boolean;
    failed: boolean;
  }>({ request: null, movies: [], hasMore: false, failed: false });

  const loading = !!fetchPage && feed.request !== request;
  const replacing = loading && request.page === 0 && feed.movies.length > 0;
  const hasMore = !!fetchPage && !loading && feed.hasMore;

  useEffect(() => {
    if (!request.fetchPage) return;
    const controller = new AbortController();
    const { signal } = controller;

    request.fetchPage(request.page, signal).then(batch => {
      if (signal.aborted) return;
      setFeed(previous => {
        const items = new Map<string, T>();
        if (request.page > 0) {
          for (const entry of previous.movies) items.set(getId(entry), entry);
        }
        const count = items.size;
        for (const entry of batch) items.set(getId(entry), entry);
        return {
          request, movies: Array.from(items.values()), failed: false,
          hasMore: batch.length >= PAGE_LIMIT && items.size > count,
        };
      });
    }).catch(() => {
      if (signal.aborted) return;
      setFeed(previous => ({
        request, movies: request.page ? previous.movies : [], hasMore: false, failed: true,
      }));
    });
    return () => controller.abort();
  }, [request, getId]);

  const refs = useInfiniteScroll({
    hasMore, loading, page: request.page,
    onLoadMore: page => setCursor({ fetchPage, page }),
  });

  return {
    ...refs, movies: feed.movies, loading, replacing, hasMore,
    failed: !loading && feed.failed,
    retry: () => setCursor(request),
  };
}
