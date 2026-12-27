'use client';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
    DragStartEvent,
    DragOverlay,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableTag, Tag } from './SortableTag';
import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface RecommendTagConfig {
    label: string;
    isSelected: boolean;
    onSelect: () => void;
}

interface TagListProps {
    tags: Tag[];
    selectedTag: string;
    showTagManager: boolean;
    justAddedTag: boolean;
    onTagSelect: (tagId: string) => void;
    onTagDelete: (tagId: string) => void;
    onDragEnd: (event: DragEndEvent) => void;
    onJustAddedTagHandled?: () => void;
    recommendTag?: RecommendTagConfig;
}

export function TagList({
    tags,
    selectedTag,
    showTagManager,
    justAddedTag,
    onTagSelect,
    onTagDelete,
    onDragEnd,
    onJustAddedTagHandled,
    recommendTag,
}: TagListProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const [edges, setEdges] = useState({ left: false, right: false });
    useEffect(() => {
        const track = scrollContainerRef.current;
        if (!track) return;
        const measure = () => {
            const left = track.scrollLeft > 1;
            const right = track.scrollWidth - track.clientWidth - track.scrollLeft > 1;
            setEdges(old => old.left === left && old.right === right ? old : { left, right });
        };
        const observer = new ResizeObserver(measure);
        observer.observe(track);
        track.addEventListener("scroll", measure);
        measure();
        return () => { observer.disconnect(); track.removeEventListener("scroll", measure); };
    }, [tags, showTagManager, recommendTag?.label]);

    useEffect(() => {
        const track = scrollContainerRef.current;
        if (!track) return;
        if (justAddedTag) {
            track.scrollTop = track.scrollHeight;
            onJustAddedTagHandled?.();
        } else if (!showTagManager) {
            const selected = track.querySelector<HTMLElement>('[aria-pressed="true"]');
            if (selected) {
                // Only reveal the clipped edge. Never scroll the document or recenter a visible tag.
                const bounds = track.getBoundingClientRect();
                const item = selected.getBoundingClientRect();
                const left = item.left - bounds.left - 40;
                const right = item.right - bounds.right + 40;
                if (left < 0) track.scrollLeft += left;
                else if (right > 0) track.scrollLeft += right;
            }
        }
    }, [selectedTag, showTagManager, justAddedTag, onJustAddedTagHandled]);

    function scroll(direction: number) {
        const track = scrollContainerRef.current;
        if (track) track.scrollBy({
            left: direction * track.clientWidth * .8,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
    }
    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveId(null);
        onDragEnd(event);
    };

    const activeTag = tags.find((t) => t.id === activeId);

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveId(null)}
        >
            <div className="tag-strip">
              {edges.left && !showTagManager && (
                <button className="tag-step prev" aria-label="向左滚动标签" onClick={() => scroll(-1)}><ChevronLeft size={19} /></button>
              )}
              <div ref={scrollContainerRef} className={showTagManager ? "tag-track" : "tag-track scrollbar-hide"}
                data-prev={edges.left && !showTagManager} data-next={edges.right && !showTagManager}
                role="group" aria-label="标签">
                {recommendTag && !showTagManager && (
                    <button onClick={recommendTag.onSelect} className="tag" aria-pressed={recommendTag.isSelected} data-focusable>
                        <Sparkles size={16} />{recommendTag.label}
                    </button>
                )}
                <SortableContext
                    items={tags.map((t) => t.id)}
                    strategy={rectSortingStrategy}
                >
                    {tags.map((tag) => (
                        <SortableTag
                            key={tag.id}
                            tag={tag}
                            selectedTag={selectedTag}
                            showTagManager={showTagManager}
                            onTagSelect={onTagSelect}
                            onTagDelete={onTagDelete}
                            canDelete={tags.length > 1}
                        />
                    ))}
                </SortableContext>
              </div>
              {edges.right && !showTagManager && (
                <button className="tag-step next" aria-label="向右滚动标签" onClick={() => scroll(1)}><ChevronRight size={19} /></button>
              )}
            </div>

            <DragOverlay>
                {activeId && activeTag ? (
                    <div className="relative flex-shrink-0">
                        <button className="glass-pill lens">
                            {activeTag.label}
                        </button>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
