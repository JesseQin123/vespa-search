import React from 'react';
import { Plus, Search, Grid, List as ListIcon, X } from 'lucide-react';
import { Collection, ViewMode, SearchResult } from '../types';
import { CollectionGridView } from '../components/Collections/CollectionGridView';
import { CollectionListView } from '../components/Collections/CollectionListView';
import { SearchOptionsDropdown } from '../components/Search/SearchOptionsDropdown';
import { SearchResults } from '../components/Search/SearchResults';
import { useSearch } from '../hooks/useSearch';

interface BrandAssetsViewProps {
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: ViewMode) => void;
  onCollectionClick: (collection: Collection) => void;
  onSearchResultClick: (result: SearchResult) => void;
  onUploadClick: () => void;
  collections: Collection[];
}

export const BrandAssetsView: React.FC<BrandAssetsViewProps> = ({
  viewMode,
  onViewModeChange,
  onCollectionClick,
  onSearchResultClick,
  onUploadClick,
  collections,
}) => {
  const {
    query,
    filters,
    results,
    totalCount,
    isLoading,
    error,
    isSearchActive,
    setQuery,
    setFilters,
    clearSearch,
    retrySearch,
  } = useSearch();

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Brand Assets</h1>
          <p className="text-slate-500 text-sm max-w-2xl">
            Manage your brand collections and digital assets in one centralized hub.
          </p>
        </div>
        <button
          onClick={onUploadClick}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 active:scale-95 transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
        >
          <Plus size={18} strokeWidth={2.5} /> Create New
        </button>
      </div>

      {/* Search Box with Options */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search content by keywords, descriptions, or concepts..."
            className="w-full pl-14 pr-12 py-4 bg-white border border-gray-200 rounded-2xl text-lg font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-soft-md transition-all placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
              title="Clear search"
            >
              <X size={20} />
            </button>
          )}
        </div>
        <SearchOptionsDropdown filters={filters} onFiltersChange={setFilters} />
      </div>

      {/* Filter & View Toggle Toolbar - Only show when not searching */}
      {!isSearchActive && (
        <div className="flex flex-wrap gap-4 justify-between items-center bg-white p-1.5 rounded-2xl border border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2 px-3">
            <span className="px-3 py-2 text-sm font-medium text-slate-500">
              {collections.length} collection{collections.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'grid'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-white shadow-sm text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ListIcon size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Content Area: Search Results or Collections */}
      {isSearchActive ? (
        <SearchResults
          results={results}
          totalCount={totalCount}
          isLoading={isLoading}
          error={error}
          query={query}
          onResultClick={onSearchResultClick}
          onRetry={retrySearch}
        />
      ) : viewMode === 'grid' ? (
        <CollectionGridView collections={collections} onCollectionClick={onCollectionClick} />
      ) : (
        <CollectionListView collections={collections} onCollectionClick={onCollectionClick} />
      )}
    </div>
  );
};
