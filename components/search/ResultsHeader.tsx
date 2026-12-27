'use client';

import { Badge } from '@/components/ui/Badge';
import { Icons } from '@/components/ui/Icon';

interface ResultsHeaderProps {
  loading: boolean;
  resultsCount: number;
}

export function ResultsHeader({
  loading,
  resultsCount,
}: ResultsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-[var(--text-color)] flex items-center gap-3">
          <span>搜索结果</span>
        </h2>
        <div className="flex items-center gap-3">
          {loading && (
            <Badge variant="secondary" className="text-sm">
              <span className="flex items-center gap-2">
                <Icons.Search size={14} />
                搜索中...
              </span>
            </Badge>
          )}
          {!loading && (
            <span className="text-[var(--text-color-secondary)] text-sm">{resultsCount} 个视频</span>
          )}
        </div>
      </div>
    </div>
  );
}
