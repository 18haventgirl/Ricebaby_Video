import { Film, RefreshCw } from 'lucide-react';
import { PAGE_LIMIT } from '@/lib/hooks/useCatalogPages';
import { MovieCard, type CatalogMovie } from './MovieCard';

interface MovieGridProps {
  movies: CatalogMovie[];
  loading: boolean;
  replacing?: boolean;
  hasMore: boolean;
  failed?: boolean;
  retry?: () => void;
  isPremium?: boolean;
  onSearch: (title: string) => void;
  prefetchRef: React.RefObject<HTMLDivElement | null>;
  loadMoreRef: React.RefObject<HTMLDivElement | null>;
}

export function MovieGrid({
  movies, loading, replacing = false, hasMore, failed, retry, isPremium, onSearch, prefetchRef, loadMoreRef,
}: MovieGridProps) {
  return (
    <div className="catalog" aria-busy={loading}>
      {replacing && <span role="status" className="catalog-updating">正在更新片单…</span>}
      <div className="poster-grid" aria-busy={loading} inert={replacing}>
        {movies.map((movie, index) => (
          <MovieCard key={movie.id} movie={movie} onSearch={onSearch} eager={index < 6} isPremium={isPremium} />
        ))}
        {loading && !movies.length && Array.from({ length: PAGE_LIMIT }, (_, index) => (
          <div key={"loading-" + index} className="poster-skeleton" aria-hidden><div className="poster" /></div>
        ))}
      </div>
      {replacing ? (
        <div className="h-[84px]" />
      ) : loading ? (
        <p className="feed-note" role="status">正在加载片单…</p>
      ) : failed ? (
        <div className="feed-note" role="status">
          片单暂时加载失败
          <button className="glass-pill" onClick={retry}><RefreshCw size={16} />重试</button>
        </div>
      ) : !movies.length ? (
        <p className="feed-note" role="status"><Film size={22} />暂无内容，试试其他标签</p>
      ) : hasMore ? (
        <>
          <div ref={prefetchRef} className="h-1" />
          <div ref={loadMoreRef} className="h-20" />
        </>
      ) : (
        <p className="feed-note">没有更多内容了</p>
      )}
    </div>
  );
}
