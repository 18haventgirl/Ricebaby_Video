'use client';

import { Fragment, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, Globe, Languages, Tag, X } from 'lucide-react';
import type { FilterOption } from '@/lib/hooks/useSearchFilters';

const filters = {
  source: { icon: Globe, label: '片源', name: '视频源' },
  type: { icon: Tag, label: '分类', name: '类型' },
  language: { icon: Languages, label: '语言', name: '语言' },
};

interface FilterRowProps {
  kind: keyof typeof filters;
  options: FilterOption[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onClear: () => void;
}

export function FilterRow({ kind, options, selected, onToggle, onClear }: FilterRowProps) {
  const { icon: Icon, label, name } = filters[kind];
  const storageKey = 'ricebabyvideo_' + kind + '_badges_expanded';
  const listId = useId();
  const list = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(() =>
    typeof window === 'undefined' || localStorage.getItem(storageKey) !== 'false'
  );
  const [multiline, setMultiline] = useState(false);

  const groups = useMemo(() => {
    const grouped = new Map<string, FilterOption[]>();
    for (const option of options) {
      const key = option.typeName || '';
      const group = grouped.get(key);
      if (group) group.push(option);
      else grouped.set(key, [option]);
    }
    return Array.from(grouped);
  }, [options]);

  useLayoutEffect(() => {
    const items = list.current;
    if (!items) return;
    const measure = () => {
      const first = items.firstElementChild;
      setMultiline(!!first && items.clientHeight > first.clientHeight + 12);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(items);
    measure();
    return () => observer.disconnect();
  }, []);

  function changeExpansion(value: boolean) {
    setExpanded(value);
    localStorage.setItem(storageKey, String(value));
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
      index + (event.key === 'ArrowLeft' ? -1 : 1);
    // Native focus reveals just the clipped edge, without a second animated scroll.
    buttons[next]?.focus();
  }

  return (
    <div className="filter-row" role="group" aria-label={name + '筛选'}>
      <div className="filter-label"><Icon size={16} />{label}</div>
      <div className="filter-window scrollbar-hide" data-collapsed={!expanded && multiline}>
        <div ref={list} id={listId} className="filter-options" onKeyDown={navigate}>
          {groups.map(([group, items]) => (
            <Fragment key={group}>
              {group && <span className="filter-group">{group}</span>}
              {items.map(item => {
                const active = selected.has(item.id);
                return (
                  <button key={item.id} disabled={!item.count} aria-pressed={active} data-focusable
                    aria-label={item.name + ' ' + name + '，' + item.count + ' 个视频' + (active ? '，已选中' : '')}
                    onFocus={event => {
                      if (!expanded && event.currentTarget.offsetTop > 40) changeExpansion(true);
                    }}
                    onClick={() => onToggle(item.id)}>
                    <span>{item.name}</span>
                    <span className="filter-count" style={{ minWidth: Math.max(2, String(item.total ?? item.count).length) + 'ch' }}>
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <div className="filter-actions">
        {multiline && (
          <button className="filter-expand" onClick={() => changeExpansion(!expanded)}
            aria-controls={listId} aria-expanded={expanded}
            aria-label={(expanded ? '收起' : '展开更多') + label} title={expanded ? '收起' : '展开更多'}>
            <ChevronDown size={16} />
          </button>
        )}
        {selected.size > 0 && (
          <button aria-label={'清除' + label + '筛选 (' + selected.size + ')'} title={'清除' + label + '筛选'}
            onClick={onClear}>
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
