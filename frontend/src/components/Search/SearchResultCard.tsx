import React from 'react';
import { FileText, Image as ImageIcon, ExternalLink, Calendar } from 'lucide-react';
import type { SearchResult } from '@/types';
import { getImageUrl } from '@/services/api';

interface SearchResultCardProps {
  result: SearchResult;
  onClick: () => void;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({ result, onClick }) => {
  const isImage = result.content_type === 'image';
  const formattedDate = result.created_at
    ? new Date(result.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  // Truncate body text for preview
  const truncateText = (text: string, maxLength: number = 200) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-soft hover:shadow-soft-lg hover:border-blue-200 transition-all duration-300 group cursor-pointer flex flex-col"
    >
      {/* Image or Text Preview */}
      <div className="relative h-52 bg-slate-50 flex items-center justify-center overflow-hidden">
        {isImage && result.image_file_name ? (
          <img
            src={getImageUrl(result.image_file_name)}
            alt={result.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect fill="%23f1f5f9" width="100" height="100"/><text x="50" y="50" font-size="12" fill="%2394a3b8" text-anchor="middle" dy=".3em">No Image</text></svg>';
            }}
          />
        ) : (
          <div className="p-6 w-full h-full flex flex-col items-center justify-center">
            <FileText size={48} className="text-slate-300 mb-3" />
            {result.body && (
              <p className="text-xs text-slate-500 text-center line-clamp-4 leading-relaxed">
                {truncateText(result.body, 150)}
              </p>
            )}
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-md uppercase flex items-center gap-1.5 ${
              isImage
                ? 'bg-purple-50 text-purple-600 border border-purple-100/50'
                : 'bg-emerald-50 text-emerald-600 border border-emerald-100/50'
            }`}
          >
            {isImage ? <ImageIcon size={10} /> : <FileText size={10} />}
            {result.content_type}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900 text-lg truncate" title={result.title}>
              {result.title}
            </h3>
            {formattedDate && (
              <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-slate-400">
                <Calendar size={12} />
                <span>{formattedDate}</span>
              </div>
            )}
          </div>
          {result.url && (
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-slate-300 hover:text-blue-500 transition-colors p-1 shrink-0"
              title="Open source URL"
            >
              <ExternalLink size={18} />
            </a>
          )}
        </div>

        {/* Body Preview for Text */}
        {!isImage && result.body && (
          <p className="mt-3 text-sm text-slate-500 line-clamp-2">{truncateText(result.body, 120)}</p>
        )}

        {/* Footer */}
        <div className="mt-auto pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Relevance:</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
              {result.relevance.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
