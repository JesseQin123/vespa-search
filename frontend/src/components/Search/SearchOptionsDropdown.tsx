import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import type { SearchFilters, ContentType, RankingProfile } from '@/types';

interface SearchOptionsDropdownProps {
  filters: SearchFilters;
  onFiltersChange: (filters: Partial<SearchFilters>) => void;
}

const CONTENT_TYPE_OPTIONS: { value: ContentType; label: string }[] = [
  { value: 'all', label: 'All Content' },
  { value: 'text', label: 'Text Documents' },
  { value: 'image', label: 'Images' },
];

const RANKING_OPTIONS: { value: RankingProfile; label: string; description: string }[] = [
  { value: 'text_search', label: 'Text Search', description: 'BM25 keyword matching' },
  { value: 'image_search', label: 'Image Search', description: 'CLIP semantic search' },
  { value: 'hybrid', label: 'Hybrid', description: 'Combined text + image' },
];

const LIMIT_OPTIONS = [10, 20, 50, 100];

export const SearchOptionsDropdown: React.FC<SearchOptionsDropdownProps> = ({
  filters,
  onFiltersChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.content_type !== 'all') count++;
    if (filters.ranking_profile !== 'text_search') count++;
    if (filters.limit !== 20) count++;
    return count;
  };

  const activeCount = getActiveFiltersCount();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-3 rounded-xl border transition-all duration-200 flex items-center gap-2 ${
          isOpen
            ? 'bg-blue-50 border-blue-200 text-blue-600'
            : 'bg-white border-gray-200 text-slate-600 hover:border-gray-300 hover:text-slate-800'
        }`}
        title="Search Options"
      >
        <SlidersHorizontal size={20} />
        {activeCount > 0 && (
          <span className="text-xs font-bold bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-lg z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-slate-900">Search Options</h3>
            <p className="text-xs text-slate-500 mt-1">Customize your search parameters</p>
          </div>

          <div className="p-4 space-y-5">
            {/* Content Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Content Type
              </label>
              <div className="flex gap-2">
                {CONTENT_TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => onFiltersChange({ content_type: option.value })}
                    className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      filters.content_type === option.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-slate-600 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ranking Profile */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Search Method
              </label>
              <div className="space-y-2">
                {RANKING_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => onFiltersChange({ ranking_profile: option.value })}
                    className={`w-full px-4 py-3 rounded-lg text-left transition-all ${
                      filters.ranking_profile === option.value
                        ? 'bg-blue-50 border-2 border-blue-200'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${
                        filters.ranking_profile === option.value ? 'text-blue-700' : 'text-slate-700'
                      }`}>
                        {option.label}
                      </span>
                      {filters.ranking_profile === option.value && (
                        <span className="text-blue-600 text-xs font-semibold">Selected</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{option.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Results Limit */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Results per page
              </label>
              <div className="relative">
                <select
                  value={filters.limit}
                  onChange={(e) => onFiltersChange({ limit: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {LIMIT_OPTIONS.map((limit) => (
                    <option key={limit} value={limit}>
                      {limit} results
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-100">
            <button
              onClick={() => {
                onFiltersChange({
                  content_type: 'all',
                  ranking_profile: 'text_search',
                  limit: 20,
                });
              }}
              className="w-full px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Reset to defaults
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
