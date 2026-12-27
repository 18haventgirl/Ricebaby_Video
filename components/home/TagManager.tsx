import { EditorDialog } from '@/components/ui/EditorDialog';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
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
  newTagInput?: string;
  justAddedTag?: boolean;
  onTagSelect: (tagId: string) => void;
  onTagDelete: (tagId: string) => void;
  onToggleManager: () => void;
  onRestoreDefaults: () => void;
  onNewTagInputChange?: (value: string) => void;
  onAddTag?: () => void;
  onDragEnd: (event: DragEndEvent) => void;
  onJustAddedTagHandled?: () => void;
  isLoadingTags?: boolean;
  recommendTag?: RecommendTagConfig;
}

export function TagManager({
  children,
  tags,
  selectedTag,
  showTagManager,
  newTagInput = '',
  justAddedTag = false,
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
  const listProps = {
    tags, selectedTag, onTagSelect, onTagDelete, onDragEnd, onJustAddedTagHandled,
  };

  return (
    <div className="filters">
      {children}
      {isLoadingTags ? (
        <div className="tag-loading" role="status">加载标签…</div>
      ) : (
        <TagList {...listProps} showTagManager={false} justAddedTag={false} recommendTag={recommendTag} />
      )}
      <button className="glass-pill edit-tags" onClick={onToggleManager} disabled={isLoadingTags || !tags.length}
        aria-label="管理标签" aria-haspopup="dialog" aria-expanded={showTagManager} data-focusable>
        <SlidersHorizontal size={18} />
        <span>管理标签</span>
      </button>
      {showTagManager && (
        <EditorDialog className="tag-editor" title="管理标签" onClose={onToggleManager}>
          <div className="edit-fields">
            {onNewTagInputChange && onAddTag && (
              <TagInput newTagInput={newTagInput} onNewTagInputChange={onNewTagInputChange} onAddTag={onAddTag}
                duplicate={tags.some(tag => tag.label === newTagInput.trim())} />
            )}
            <button className="glass-pill" onClick={onRestoreDefaults}><RotateCcw size={15} />恢复默认</button>
          </div>
          <TagList {...listProps} showTagManager justAddedTag={justAddedTag} />
        </EditorDialog>
      )}
    </div>
  );
}
