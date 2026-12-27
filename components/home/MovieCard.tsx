import { memo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Star } from 'lucide-react';

export interface CatalogMovie {
  id: string;
  title: string;
  cover?: string;
  rate?: string;
  url?: string;
  remarks?: string;
  category?: string;
}

interface MovieCardProps {
  movie: CatalogMovie;
  eager: boolean;
  onSearch: (title: string) => void;
  isPremium?: boolean;
}

export const MovieCard = memo(function MovieCard({ movie, onSearch, isPremium, eager }: MovieCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="movie-card">
      <Link
        className="movie-link"
        href={(isPremium ? '/premium' : '/') + '?q=' + encodeURIComponent(movie.title)}
        prefetch={false}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSearch(movie.title);
        }}
        data-focusable
      >
        <div className="poster">
          <Image
            src={imageError || !movie.cover ? '/placeholder-poster.svg' : movie.cover}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 599px) 33vw, (max-width: 889px) 25vw, (max-width: 1179px) 20vw, 16vw"
            loading={eager ? "eager" : "lazy"}
            unoptimized
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
          {movie.remarks && <span className="result-remarks">{movie.remarks}</span>}
          <span className="poster-peek" aria-hidden><Search size={16} />查找片源</span>
        </div>
        <h2>{movie.title}</h2>
        {movie.category && <p className="result-details">{movie.category}</p>}
      </Link>
      {movie.url && Number(movie.rate) > 0 && (
        <a className="poster-rating" href={movie.url} target="_blank" rel="noopener noreferrer"
          aria-label={movie.title + '，豆瓣评分 ' + movie.rate + '，在新窗口打开'} title="在豆瓣中查看">
          <Star size={13} fill="currentColor" />{movie.rate}
        </a>
      )}
    </article>
  );
});
