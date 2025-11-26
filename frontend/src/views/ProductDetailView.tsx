import React from 'react';
import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  Calendar,
  ExternalLink,
  Download,
  Share2,
  Star,
} from 'lucide-react';
import type { SearchResult } from '@/types';
import { getImageUrl } from '@/services/api';

interface ProductDetailViewProps {
  result: SearchResult;
  onBack: () => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ result, onBack }) => {
  const isImage = result.content_type === 'image';
  const formattedDate = result.created_at
    ? new Date(result.created_at).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: result.title,
        text: result.body?.substring(0, 200) || result.title,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleDownload = () => {
    if (isImage && result.image_file_name) {
      const link = document.createElement('a');
      link.href = getImageUrl(result.image_file_name);
      link.download = result.image_file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* Header with Back Button and Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to search results
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShare}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center gap-2"
          >
            <Share2 size={16} />
            Share
          </button>
          {isImage && result.image_file_name && (
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Download size={16} />
              Download
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-soft overflow-hidden">
        {/* Image Content */}
        {isImage && result.image_file_name ? (
          <div className="bg-slate-100">
            <img
              src={getImageUrl(result.image_file_name)}
              alt={result.title}
              className="w-full max-h-[500px] object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect fill="%23f1f5f9" width="400" height="300"/><text x="200" y="150" font-size="16" fill="%2394a3b8" text-anchor="middle" dy=".3em">Image not available</text></svg>';
              }}
            />
          </div>
        ) : (
          /* Text Content Header */
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <FileText size={32} className="text-white" />
              </div>
              <div>
                <span className="text-emerald-100 text-sm font-medium">Text Document</span>
                <h1 className="text-2xl font-bold text-white mt-1">{result.title}</h1>
              </div>
            </div>
          </div>
        )}

        {/* Details Section */}
        <div className="p-8">
          {/* Title for images */}
          {isImage && (
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                <ImageIcon size={24} className="text-purple-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{result.title}</h1>
                <span className="text-sm text-slate-500 mt-1 inline-flex items-center gap-1.5">
                  <Star size={14} className="text-yellow-500" />
                  Relevance Score: {result.relevance.toFixed(4)}
                </span>
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {/* Content Type */}
            <div className="bg-slate-50 rounded-xl p-4">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Content Type
              </span>
              <div className="flex items-center gap-2 mt-2">
                {isImage ? (
                  <ImageIcon size={18} className="text-purple-500" />
                ) : (
                  <FileText size={18} className="text-emerald-500" />
                )}
                <span className="font-semibold text-slate-800 capitalize">
                  {result.content_type}
                </span>
              </div>
            </div>

            {/* Created Date */}
            {formattedDate && (
              <div className="bg-slate-50 rounded-xl p-4">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Created Date
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <Calendar size={18} className="text-blue-500" />
                  <span className="font-semibold text-slate-800">{formattedDate}</span>
                </div>
              </div>
            )}

            {/* Relevance Score (for text) */}
            {!isImage && (
              <div className="bg-slate-50 rounded-xl p-4">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Relevance Score
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <Star size={18} className="text-yellow-500" />
                  <span className="font-semibold text-slate-800">
                    {result.relevance.toFixed(4)}
                  </span>
                </div>
              </div>
            )}

            {/* Source URL */}
            {result.url && (
              <div className="bg-slate-50 rounded-xl p-4 sm:col-span-2 lg:col-span-3">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Source URL
                </span>
                <div className="flex items-center gap-2 mt-2">
                  <ExternalLink size={18} className="text-blue-500 shrink-0" />
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:text-blue-700 hover:underline truncate"
                  >
                    {result.url}
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Body Text (for text documents) */}
          {!isImage && result.body && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Document Content</h2>
              <div className="bg-slate-50 rounded-xl p-6">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{result.body}</p>
              </div>
            </div>
          )}

          {/* Document ID */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <span className="text-xs font-medium text-slate-400">Document ID: {result.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
