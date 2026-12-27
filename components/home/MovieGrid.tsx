import { Film, RefreshCw } from 'lucide-react';
import { MovieCard, type CatalogMovie } from './MovieCard';

interface MovieGridProps {
  movies: CatalogMovie[];
  loading: boolean;
  hasMore: boolean;
  failed?: boolean;
  retry?: () => void;
  isPremium?: boolean;
  onSearch: (title: string) => void;
  prefetchRef: React.RefObject<HTMLDivElement | null>;
  loadMoreRef: React.RefObject<HTMLDivElement | null>;
}

export function MovieGrid({
  movies, loading, hasMore, failed, retry, isPremium, onSearch, prefetchRef, loadMoreRef,
}: MovieGridProps) {
  return (
    <>
      <div className="poster-grid" aria-busy={loading}>
        {movies.map((movie, index) => (
          <MovieCard key={movie.id} movie={movie} onSearch={onSearch} eager={index < 6} isPremium={isPremium} />
        ))}
        {loading && !movies.length && Array.from({ length: 12 }, (_, index) => (
          <div key={index} className="poster-skeleton" aria-hidden><div className="poster" /></div>
        ))}
      </div>
      {loading ? (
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
    </>
  );
}
