'use client';

import { GripVertical, X } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export interface Tag {
    id: string;
    label: string;
    value: string;
}

interface SortableTagProps {
    tag: Tag;
    canDelete: boolean;
    selectedTag: string;
    showTagManager: boolean;
    onTagSelect: (id: string) => void;
    onTagDelete: (id: string) => void;
}

export function SortableTag({
    tag,
    canDelete,
    selectedTag,
    showTagManager,
    onTagSelect,
    onTagDelete,
}: SortableTagProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: tag.id, disabled: !showTagManager });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.3 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="tag-item">
            {showTagManager && (
                <button {...attributes} {...listeners} className="tag-grip" aria-label={"拖动排序 " + tag.label}>
                    <GripVertical size={16} />
                </button>
            )}
            <button onClick={() => onTagSelect(tag.id)} className="tag" aria-pressed={selectedTag === tag.id} data-focusable>
                {tag.label}
            </button>
            {showTagManager && canDelete && (
                <button onClick={() => onTagDelete(tag.id)} className="tag-delete" aria-label={"删除标签 " + tag.label}>
                    <X size={16} />
                </button>
            )}
        </div>
    );
}
