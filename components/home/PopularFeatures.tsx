'use client';

import { useCallback, useState } from 'react';
import { Clapperboard, Tv } from 'lucide-react';
import { TagManager } from './TagManager';
import { MovieGrid } from './MovieGrid';
import { useTagManager } from './hooks/useTagManager';
import { usePopularMovies } from './hooks/usePopularMovies';
import { usePersonalizedRecommendations } from './hooks/usePersonalizedRecommendations';

type SelectMovie = (title: string) => void;

// Remount the paginated list on a filter change, cancelling all old requests.
function CategoryFeed({ tag, type, onSelect }: {
  tag: string;
  type: 'movie' | 'tv';
  onSelect: SelectMovie;
}) {
  const feed = usePopularMovies(tag, type);
  return <MovieGrid {...feed} onSearch={onSelect} />;
}

export function PopularFeatures({ onSearch }: { onSearch: (query: string) => void }) {
  const {
    tags, selectedTag, contentType, newTagInput, showTagManager, justAddedTag,
    setContentType, setSelectedTag, setNewTagInput, setShowTagManager, setJustAddedTag,
    handleAddTag, handleDeleteTag, handleRestoreDefaults, handleDragEnd, isLoadingTags,
  } = useTagManager();
  const finishAdding = useCallback(() => setJustAddedTag(false), [setJustAddedTag]);
  const recommended = usePersonalizedRecommendations(false);
  const [preferHistory, setPreferHistory] = useState(true);
  const personal = recommended.hasHistory && preferHistory;
  const tag = tags.find(item => item.id === selectedTag)?.value || '热门';

  function chooseType(type: 'movie' | 'tv') {
    setPreferHistory(false);
    setContentType(type);
  }

  function chooseTag(id: string) {
    if (id === 'custom_高级' || tags.find(t => t.id === id)?.label === '高级') {
      window.location.assign('/premium');
      return;
    }
    setPreferHistory(false);
    setSelectedTag(id);
  }

  return (
    <section aria-label="发现影视">
      <TagManager
        tags={tags}
        selectedTag={personal ? '' : selectedTag}
        showTagManager={showTagManager}
        newTagInput={newTagInput}
        justAddedTag={justAddedTag}
        onTagSelect={chooseTag}
        onTagDelete={handleDeleteTag}
        onToggleManager={() => setShowTagManager(!showTagManager)}
        onRestoreDefaults={handleRestoreDefaults}
        onNewTagInputChange={setNewTagInput}
        onAddTag={handleAddTag}
        onDragEnd={handleDragEnd}
        onJustAddedTagHandled={finishAdding}
        isLoadingTags={isLoadingTags}
        recommendTag={recommended.hasHistory ? {
          label: '为你推荐', isSelected: personal, onSelect: () => setPreferHistory(true),
        } : undefined}
      >
        <div className="type-switch" role="group" aria-label="内容类型" data-type={personal ? 'both' : contentType}>
          <button aria-pressed={!personal && contentType === 'movie'} onClick={() => chooseType('movie')} data-focusable>
            <Clapperboard size={18} />电影
          </button>
          <button aria-pressed={!personal && contentType === 'tv'} onClick={() => chooseType('tv')} data-focusable>
            <Tv size={18} />电视剧
          </button>
        </div>
      </TagManager>
      {personal ? (
        <MovieGrid {...recommended} onSearch={onSearch} />
      ) : (
        <CategoryFeed key={contentType + ':' + tag} tag={tag} type={contentType} onSelect={onSearch} />
      )}
    </section>
  );
}
