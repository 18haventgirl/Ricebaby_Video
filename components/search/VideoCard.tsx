'use client';

import { memo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Layers, Play } from 'lucide-react';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import { getLatencyInfo } from '@/lib/utils/latency';
import type { Video } from '@/lib/types';
import { parseVideoTitle } from '@/lib/utils/video';
import type { ResolutionInfo } from '@/lib/hooks/useResolutionProbe';

interface VideoCardProps {
  video: Video;
  videoUrl: string;
  cardId: string;
  isActive: boolean;
  onCardClick: (e: React.MouseEvent, cardId: string) => void;
  isPremium?: boolean;
  latencies?: Record<string, number>;
  resolution?: ResolutionInfo | null;
  isProbing?: boolean;
  sourceCount?: number;
  bestLatency?: number;
}

export const VideoCard = memo(function VideoCard({
  video, videoUrl, cardId, isActive, onCardClick, isPremium, latencies, resolution,
  isProbing, sourceCount, bestLatency,
}: VideoCardProps) {
  const [brokenCover, setBrokenCover] = useState('');
  const latency = bestLatency ?? latencies?.[video.source] ?? video.latency;
  const speed = latency !== undefined ? getLatencyInfo(latency) : null;
  const title = parseVideoTitle(video.vod_name).cleanTitle || video.vod_name;
  const source = sourceCount ? sourceCount + ' 个源' : video.sourceName;
  const details = [video.vod_year, video.type_name, video.vod_lang].filter(Boolean).join(' · ');

  return (
    <article role="listitem" className="movie-card result-card" data-active={isActive}>
      <Link
        href={videoUrl}
        className="movie-link"
        aria-label={[video.vod_name, source, video.vod_remarks].filter(Boolean).join('，')}
        onClick={event => onCardClick(event, cardId)}
        prefetch={false}
        data-focusable
      >
        <div className="poster">
          <Image
            src={video.vod_pic && video.vod_pic !== brokenCover ? video.vod_pic : '/placeholder-poster.svg'}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 599px) 50vw, (max-width: 920px) 25vw, 17vw"
            unoptimized
            referrerPolicy="no-referrer"
            onError={() => setBrokenCover(video.vod_pic || '')}
          />
          {source && <span className="result-source">{sourceCount && <Layers size={13} />}<span>{source}</span></span>}
          {video.vod_remarks && <span className="result-remarks">{video.vod_remarks}</span>}
          <span className="poster-peek" aria-hidden><Play size={15} fill="currentColor" />{isActive ? '再次点击播放' : '播放'}</span>
        </div>
        <h2>{title}</h2>
        {details && <p className="result-details" title={details}>{details}</p>}
        <div className="result-quality">
          {speed && <span title="响应时间"><i style={{ background: speed.color }} />{speed.label}</span>}
          {resolution ? <span>{resolution.label}</span> : isProbing && <span>检测中…</span>}
        </div>
      </Link>
      <FavoriteButton
        videoId={video.vod_id}
        source={video.source}
        title={video.vod_name}
        poster={video.vod_pic}
        sourceName={video.sourceName}
        type={video.type_name}
        year={video.vod_year}
        remarks={video.vod_remarks}
        size={17}
        className="result-favorite"
        isPremium={isPremium}
      />
    </article>
  );
});
