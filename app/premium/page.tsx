'use client';

import { Suspense } from 'react';
import { SearchForm } from '@/components/search/SearchForm';
import { NoResults } from '@/components/search/NoResults';
import { Navbar } from '@/components/layout/Navbar';
import { SearchResults } from '@/components/home/SearchResults';
import { usePremiumHomePage } from '@/lib/hooks/usePremiumHomePage';
import { PremiumContent } from '@/components/premium/PremiumContent';
import { PremiumPasswordGate } from '@/components/PremiumPasswordGate';

function PremiumHomePage() {
  const {
    query,
    hasSearched,
    noSources,
    loading,
    searchIssue,
    results,
    availableSources,
    completedSources,
    totalSources,
    handleSearch,
    handleReset,
    handleCancelSearch,
  } = usePremiumHomePage();

  return (
    <div className="discovery" data-browsing={!hasSearched && !loading}>
      <Navbar onReset={handleReset} isPremiumMode />
      <main className="site-width">
        <SearchForm
          onSearch={handleSearch}
          onClear={handleReset}
          onCancelSearch={handleCancelSearch}
          isLoading={loading}
          initialQuery={query}
          checkedSources={completedSources}
          totalSources={totalSources}
          isPremium={true}
        />
        {results.length > 0 && (
          <SearchResults
            results={results}
            availableSources={availableSources}
            loading={loading}
            isPremium
          />
        )}
        {!loading && !hasSearched && <PremiumContent onSearch={handleSearch} noSources={noSources} />}
        {!loading && hasSearched && results.length === 0 && (
          <NoResults issue={searchIssue} onReset={handleReset} noSources={noSources} isPremium />
        )}
      </main>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[var(--accent-color)] border-t-transparent"></div>
      </div>
    }>
      <PremiumPasswordGate>
        <PremiumHomePage />
      </PremiumPasswordGate>
    </Suspense>
  );
}
