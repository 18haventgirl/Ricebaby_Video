import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { SearchHistoryDropdown } from '@/components/search/SearchHistoryDropdown';
import { useSearchHistory } from '@/lib/hooks/useSearchHistory';
import { useSearchBoxHandlers } from './hooks/useSearchBoxHandlers';

interface SearchBoxProps {
    onSearch: (query: string) => void;
    onClear?: () => void;
    initialQuery?: string;
    placeholder?: string;
    isPremium?: boolean;
}

export function SearchBox({ onSearch, onClear, initialQuery = '', placeholder = '搜索电影、电视剧、综艺', isPremium = false }: SearchBoxProps) {
    const [query, setQuery] = useState(initialQuery);
    const inputRef = useRef<HTMLInputElement>(null);

    // Search history hook
    const {
        searchHistory,
        isDropdownOpen,
        highlightedIndex,
        showDropdown,
        hideDropdown,
        addSearch,
        removeSearch,
        clearAll,
        selectHistoryItem,
        navigateDropdown,
        resetHighlight,
    } = useSearchHistory((selectedQuery) => {
        setQuery(selectedQuery);
        onSearch(selectedQuery);
        // Blur the input after selecting from history
        inputRef.current?.blur();
    }, isPremium);

    // Update query when initialQuery changes
    useEffect(() => {
        setQuery(initialQuery);
    }, [initialQuery]);

    const {
        handleSubmit,
        handleClear,
        handleInputFocus,
        handleInputBlur,
        handleKeyDown,
    } = useSearchBoxHandlers({
        query,
        setQuery,
        onSearch,
        onClear,
        inputRef,
        isDropdownOpen,
        highlightedIndex,
        searchHistory,
        addSearch,
        hideDropdown,
        showDropdown,
        resetHighlight,
        selectHistoryItem,
        navigateDropdown,
    });

    return (
        <form role="search" onSubmit={handleSubmit} className="search-lens">
            <Search className="search-symbol" size={22} aria-hidden />
            <input
                role="combobox"
                autoComplete="off"
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                    resetHighlight();
                    setQuery(e.target.value);
                }}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                aria-label="搜索视频内容"
                aria-expanded={isDropdownOpen && searchHistory.length > 0}
                aria-controls={isDropdownOpen && searchHistory.length ? "search-history-dropdown" : undefined}
                aria-activedescendant={isDropdownOpen && searchHistory[highlightedIndex]
                    ? `search-history-option-${highlightedIndex}` : undefined}
                aria-autocomplete="list"
                data-focusable
            />

            {(query || initialQuery) && (
                <button type="button" onClick={handleClear} className="search-clear" aria-label="清除搜索">
                    <X size={19} />
                </button>
            )}
            <button type="submit" className="lens search-submit" data-focusable
                onClick={event => {
                    if (!query.trim()) { event.preventDefault(); inputRef.current?.focus(); }
                }}>
                搜索
            </button>

            {/* Search History Dropdown */}
            <SearchHistoryDropdown
                isOpen={isDropdownOpen}
                searchHistory={searchHistory}
                highlightedIndex={highlightedIndex}
                triggerRef={inputRef}
                onSelectItem={selectHistoryItem}
                onRemoveItem={removeSearch}
                onClearAll={clearAll}
            />
        </form>
    );
}
