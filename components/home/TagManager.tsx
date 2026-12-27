import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DragEndEvent } from '@dnd-kit/core';
import { TagInput } from './TagInput';
import { TagList } from './TagList';
import { Tag } from './SortableTag';

interface RecommendTagConfig {
  label: string;
  isSelected: boolean;
  onSelect: () => void;
}

interface TagManagerProps {
  children?: React.ReactNode;
  tags: Tag[];
  selectedTag: string;
  showTagManager: boolean;
  newTagInput: string;
  justAddedTag: boolean;
  onTagSelect: (tagId: string) => void;
  onTagDelete: (tagId: string) => void;
  onToggleManager: () => void;
  onRestoreDefaults: () => void;
  onNewTagInputChange: (value: string) => void;
  onAddTag: () => void;
  onDragEnd: (event: DragEndEvent) => void;
  onJustAddedTagHandled: () => void;
  isLoadingTags?: boolean;
  recommendTag?: RecommendTagConfig;
}

export function TagManager({
  children,
  tags,
  selectedTag,
  showTagManager,
  newTagInput,
  justAddedTag,
  onTagSelect,
  onTagDelete,
  onToggleManager,
  onRestoreDefaults,
  onNewTagInputChange,
  onAddTag,
  onDragEnd,
  onJustAddedTagHandled,
  isLoadingTags,
  recommendTag,
}: TagManagerProps) {
  return (
    <div className="filters" data-editing={showTagManager}>
      {children}
      {isLoadingTags ? (
        <div className="tag-loading" role="status">加载标签…</div>
      ) : (
        <TagList
          tags={tags}
          selectedTag={selectedTag}
          showTagManager={showTagManager}
          justAddedTag={justAddedTag}
          onTagSelect={onTagSelect}
          onTagDelete={onTagDelete}
          onDragEnd={onDragEnd}
          onJustAddedTagHandled={onJustAddedTagHandled}
          recommendTag={recommendTag}
        />
      )}
      <button className="glass-pill edit-tags" onClick={onToggleManager} disabled={isLoadingTags}
        aria-label={showTagManager ? "完成" : "管理标签"} aria-expanded={showTagManager} data-focusable>
        {showTagManager ? <Check size={18} /> : <SlidersHorizontal size={18} />}
        <span>{showTagManager ? "完成" : "管理标签"}</span>
      </button>
      {showTagManager && (
        <div className="edit-fields">
          <TagInput newTagInput={newTagInput} onNewTagInputChange={onNewTagInputChange} onAddTag={onAddTag}
            duplicate={tags.some(tag => tag.label === newTagInput.trim())} />
          <button className="glass-pill" onClick={onRestoreDefaults}><RotateCcw size={15} />恢复默认</button>
        </div>
      )}
    </div>
  );
}

