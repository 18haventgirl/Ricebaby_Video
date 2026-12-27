'use client';

import { SearchLoadingAnimation } from '@/components/SearchLoadingAnimation';
import { SearchBox } from './SearchBox';

interface SearchFormProps {
  onSearch: (query: string) => void;
  onClear?: () => void;
  onCancelSearch?: () => void;
  isLoading: boolean;
  initialQuery?: string;
  currentSource?: string;
  checkedSources?: number;
  totalSources?: number;
  placeholder?: string;
  isPremium?: boolean;
}

export function SearchForm({
  onSearch,
  onClear,
  onCancelSearch,
  isLoading,
  initialQuery = '',
  currentSource = '',
  checkedSources = 0,
  totalSources = 16,
  placeholder,
  isPremium = false,
}: SearchFormProps) {
  return (
    <div className="search-stage">
      <h1>{isPremium ? "高级搜索" : <><span>今天想</span>看什么？</>}</h1>
      <SearchBox
        onSearch={onSearch}
        onClear={onClear}
        initialQuery={initialQuery}
        placeholder={placeholder}
        isPremium={isPremium}
      />

      {/* Loading Animation */}
      {isLoading && (
        <div className="mt-4 px-3">
          <SearchLoadingAnimation
            currentSource={currentSource}
            checkedSources={checkedSources}
            totalSources={totalSources}
            onCancel={onCancelSearch}
          />
        </div>
      )}
    </div>
  );
}
