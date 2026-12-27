import { useEffect, useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { Tag } from '../SortableTag';

const DEFAULT_TAG: Tag = { id: 'popular', label: '热门', value: '热门' };
const TYPE_KEY = 'ricebabyvideo_default_content_type';
type ContentType = 'movie' | 'tv';

function readTags(key: string): Tag[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(saved) && saved.length && saved.every(t => t?.id && t.label && t.value)) return saved;
  } catch { /* Discard an unreadable preference, leaving other storage intact. */ }
  return null;
}

export function useTagManager() {
  const [contentType, setType] = useState<ContentType>(() =>
    typeof window !== 'undefined' && localStorage.getItem(TYPE_KEY) === 'tv' ? 'tv' : 'movie'
  );
  const storageKey = 'ricebabyvideo_custom_tags_' + contentType;
  const [customTags, setCustomTags] = useState(() => typeof window !== 'undefined' ? readTags(storageKey) : null);
  const [defaults, setDefaults] = useState<Partial<Record<ContentType, Tag[]>>>({});
  const tags = customTags ?? defaults[contentType] ?? [DEFAULT_TAG];
  const isLoadingTags = !customTags && !defaults[contentType];
  const [selectedTag, setSelectedTag] = useState(tags[0].id);
  const [newTagInput, setNewTagInput] = useState('');
  const [showTagManager, setShowTagManager] = useState(false);
  const [justAddedTag, setJustAddedTag] = useState(false);

  function setContentType(next: ContentType) {
    if (next === contentType) return;
    const saved = readTags('ricebabyvideo_custom_tags_' + next);
    setCustomTags(saved);
    setSelectedTag(saved?.[0].id ?? DEFAULT_TAG.id);
    setType(next);
    setShowTagManager(false);
    setNewTagInput('');
    localStorage.setItem(TYPE_KEY, next);
  }

  useEffect(() => {
    if (!isLoadingTags) return;
    const controller = new AbortController();
    async function fetchTags() {
      let loaded = [DEFAULT_TAG];
      try {
        const response = await fetch('/api/douban/tags?type=' + contentType, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.tags) || controller.signal.aborted) return;
        const labels = new Set<string>([DEFAULT_TAG.label, ...data.tags]);
        loaded = Array.from(labels, label => label === DEFAULT_TAG.label ? DEFAULT_TAG : {
          id: 'tag_' + label, label, value: label,
        });
      } catch {
        // The default tag stays usable even if the category endpoint is down.
      } finally {
        if (!controller.signal.aborted) setDefaults(previous => ({ ...previous, [contentType]: loaded }));
      }
    }
    fetchTags();
    return () => controller.abort();
  }, [contentType, isLoadingTags]);

  function saveTags(next: Tag[]) {
    setCustomTags(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  function handleAddTag() {
    const label = newTagInput.trim();
    if (!label || tags.some(t => t.label === label)) return;
    saveTags([...tags, { id: 'custom_' + Date.now(), label, value: label }]);
    setNewTagInput('');
    setJustAddedTag(true);
  }

  function handleDeleteTag(id: string) {
    if (tags.length <= 1) return;
    const next = tags.filter(t => t.id !== id);
    saveTags(next);
    if (selectedTag === id) setSelectedTag(next[0].id);
  }

  function handleRestoreDefaults() {
    localStorage.removeItem(storageKey);
    setCustomTags(null);
    setDefaults(previous => ({ ...previous, [contentType]: undefined }));
    setSelectedTag(DEFAULT_TAG.id);
    setShowTagManager(false);
    setNewTagInput('');
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      saveTags(arrayMove(tags, tags.findIndex(t => t.id === active.id), tags.findIndex(t => t.id === over.id)));
    }
  }

  return {
    tags, selectedTag, contentType, newTagInput, showTagManager, justAddedTag, isLoadingTags,
    setContentType, setSelectedTag, setNewTagInput, setShowTagManager, setJustAddedTag,
    handleAddTag, handleDeleteTag, handleRestoreDefaults, handleDragEnd,
  };
}
