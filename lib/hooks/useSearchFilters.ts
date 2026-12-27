'use client';

import { useMemo, useState } from 'react';
import type { SourceBadge, Video } from '@/lib/types';

export interface FilterOption extends SourceBadge {
  total?: number;
}

type Field = 'type_name' | 'vod_lang';

function optionId(field: Field, name: string) {
  if (field === 'vod_lang') return name;
  // Group near-duplicates (动作片 / 动作) without changing 电影 or 电视剧.
  const normalized = name.replace(/\s+/g, '').normalize('NFC').toLowerCase();
  return normalized.length > 2 ? normalized.replace(/[片剧类]$/, '') : normalized;
}

// Preserve the order and label widths of the full result set. A narrower
// selection only changes counts and availability, never the number of rows.
function useOptions(all: Video[], matching: Video[], field: Field) {
  const options = useMemo(() => {
    const groups = new Map<string, SourceBadge>();
    for (const video of all) {
      const name = video[field]?.trim();
      if (!name) continue;
      const id = optionId(field, name);
      const group = groups.get(id);
      if (group) {
        group.count++;
        if (name.length < group.name.length) group.name = name;
      } else {
        groups.set(id, { id, name, count: 1 });
      }
    }
    return Array.from(groups.values()).sort((a, b) => b.count - a.count);
  }, [all, field]);

  return useMemo<FilterOption[]>(() => {
    if (matching === all) return options;
    const counts = new Map<string, number>();
    for (const video of matching) {
      const name = video[field]?.trim();
      if (!name) continue;
      const id = optionId(field, name);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return options.map(item => ({ ...item, total: item.count, count: counts.get(item.id) ?? 0 }));
  }, [all, matching, field, options]);
}

function useFilter(videos: Video[], options: FilterOption[], field: Field | 'source') {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  // Drop invalid selections before paint so an intermediate empty list cannot
  // clamp the scroll position when changing a parent filter.
  if (selected.size) {
    const valid = options.filter(item => item.count && selected.has(item.id));
    if (valid.length !== selected.size) setSelected(new Set(valid.map(item => item.id)));
  }

  const matches = useMemo(() => {
    if (!selected.size) return videos;
    return videos.filter(video => {
      const id = field === 'source' ? video.source : optionId(field, video[field]?.trim() ?? '');
      return !!id && selected.has(id);
    });
  }, [field, selected, videos]);

  function onToggle(id: string) {
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return { matches, props: { options, selected, onToggle, onClear: () => setSelected(new Set()) } };
}

export function useSearchFilters(results: Video[], availableSources: SourceBadge[]) {
  const sources = useFilter(results, availableSources, 'source');
  const typeOptions = useOptions(results, sources.matches, 'type_name');
  const types = useFilter(sources.matches, typeOptions, 'type_name');
  const languageOptions = useOptions(results, types.matches, 'vod_lang');
  const languages = useFilter(types.matches, languageOptions, 'vod_lang');
  return { source: sources.props, type: types.props, language: languages.props, matches: languages.matches };
}
