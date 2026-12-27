import { useEffect, useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { Tag } from '@/components/home/SortableTag';
import { PREMIUM_STORAGE_KEY } from '@/lib/constants/premium-tags';
import { settingsStore } from '@/lib/store/settings-store';

const recommend: Tag = { id: 'recommend', label: '今日推荐', value: '' };

// Keep the existing saved order, using current category IDs and values.
function orderedTags(defaults: Tag[]) {
  try {
    const saved: Tag[] = JSON.parse(localStorage.getItem(PREMIUM_STORAGE_KEY) || '[]');
    const order = new Map(saved.map((tag, index) => [tag.id, index]));
    return [...defaults].sort((a, b) => (order.get(a.id) ?? saved.length) - (order.get(b.id) ?? saved.length));
  } catch {
    return defaults;
  }
}

export function usePremiumTagManager(enabled: boolean) {
  const [defaults, setDefaults] = useState<Tag[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTag, setSelectedTag] = useState(recommend.id);
  const [showTagManager, setShowTagManager] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const sources = settingsStore.getSettings().premiumSources.filter(source => source.enabled);
    async function load() {
      let categories = [recommend];
      try {
        const response = await fetch('/api/premium/types', {
          method: 'POST', signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sources }),
        });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data.tags) && data.tags.length) categories = data.tags;
        }
      } catch { /* Keep recommendations available when the category request fails. */ }
      if (controller.signal.aborted) return;
      setDefaults(categories);
      setTags(orderedTags(categories));
    }
    load();
    return () => controller.abort();
  }, [enabled]);

  function save(next: Tag[]) {
    setTags(next);
    localStorage.setItem(PREMIUM_STORAGE_KEY, JSON.stringify(next));
  }

  function handleDeleteTag(id: string) {
    if (tags.length <= 1) return;
    const next = tags.filter(tag => tag.id !== id);
    if (selectedTag === id) setSelectedTag(next[0].id);
    save(next);
  }

  function handleRestoreDefaults() {
    // These tags belong to the user's enabled sources. The generic GET endpoint
    // uses a different source set and could replace the entire strip.
    localStorage.removeItem(PREMIUM_STORAGE_KEY);
    setTags(defaults);
    setSelectedTag(recommend.id);
    setShowTagManager(false);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = tags.findIndex(tag => tag.id === active.id);
    const to = tags.findIndex(tag => tag.id === over.id);
    if (from >= 0 && to >= 0) save(arrayMove(tags, from, to));
  }

  return {
    tags, selectedTag, showTagManager, loading: enabled && !tags.length,
    setSelectedTag, setShowTagManager, handleDeleteTag, handleRestoreDefaults, handleDragEnd,
  };
}
