import React from 'react';
import { SearchX, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import type { SearchResult } from '@/types';
import { SearchResultCard } from './SearchResultCard';

interface SearchResultsProps {
  results: SearchResult[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  query: string;
  onResultClick: (result: SearchResult) => void;
  onRetry?: () => void;
}

// Loading skeleton component
const LoadingSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
    <div className="h-52 bg-slate-100" />
    <div className="p-5 space-y-3">
      <div className="h-5 bg-slate-100 rounded w-3/4" />
      <div className="h-3 bg-slate-100 rounded w-1/2" />
      <div className="h-3 bg-slate-100 rounded w-full" />
      <div className="h-3 bg-slate-100 rounded w-2/3" />
    </div>
  </div>
);

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  totalCount,
  isLoading,
  error,
  query,
  onResultClick,
  onRetry,
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm font-medium">Searching for "{query}"...</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <LoadingSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <AlertCircle size={32} className="text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Search Error</h3>
        <p className="text-slate-500 text-center max-w-md mb-6">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        )}
      </div>
    );
  }

  // Empty state
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <SearchX size={32} className="text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No results found</h3>
        <p className="text-slate-500 text-center max-w-md">
          We couldn't find any results for "{query}". Try different keywords or adjust your search
          filters.
        </p>
        <div className="mt-6 text-sm text-slate-400 space-y-1">
          <p>Suggestions:</p>
          <ul className="list-disc list-inside">
            <li>Check your spelling</li>
            <li>Try more general keywords</li>
            <li>Use "Hybrid" search for better coverage</li>
            <li>Upload more content to enrich the database</li>
          </ul>
        </div>
      </div>
    );
  }

  // Results grid
  return (
    <div className="space-y-6">
      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Found <span className="font-semibold text-slate-700">{totalCount}</span> result
          {totalCount !== 1 ? 's' : ''} for "{query}"
        </p>
      </div>

      {/* Results grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {results.map((result) => (
          <SearchResultCard
            key={result.id}
            result={result}
            onClick={() => onResultClick(result)}
          />
        ))}
      </div>
    </div>
  );
};
