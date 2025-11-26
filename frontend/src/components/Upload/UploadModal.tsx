import React, { useState, useEffect, useCallback } from 'react';
import { X, FileText, Image as ImageIcon } from 'lucide-react';
import { TextUploadTab } from './TextUploadTab';
import { ImageUploadTab } from './ImageUploadTab';
import { useUpload } from '@/hooks/useUpload';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess?: () => void;
}

type TabType = 'text' | 'image';

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUploadSuccess }) => {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const { progress, uploadText, uploadImage, reset } = useUpload();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  const handleTextUpload = useCallback(
    async (file: File, title?: string, url?: string) => {
      const result = await uploadText(file, title, url);
      if (result?.success) {
        onUploadSuccess?.();
      }
    },
    [uploadText, onUploadSuccess]
  );

  const handleImageUpload = useCallback(
    async (file: File, title?: string) => {
      const result = await uploadImage(file, title);
      if (result?.success) {
        onUploadSuccess?.();
      }
    },
    [uploadImage, onUploadSuccess]
  );

  const handleTabChange = useCallback(
    (tab: TabType) => {
      setActiveTab(tab);
      reset();
    },
    [reset]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Upload Content</h2>
            <p className="text-sm text-slate-500 mt-1">
              Add new documents or images to the search index
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => handleTabChange('text')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative ${
              activeTab === 'text'
                ? 'text-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText size={18} />
            Text Documents
            {activeTab === 'text' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => handleTabChange('image')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative ${
              activeTab === 'image'
                ? 'text-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ImageIcon size={18} />
            Images
            {activeTab === 'image' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'text' ? (
            <TextUploadTab
              progress={progress}
              onUpload={handleTextUpload}
              onReset={reset}
            />
          ) : (
            <ImageUploadTab
              progress={progress}
              onUpload={handleImageUpload}
              onReset={reset}
            />
          )}
        </div>
      </div>
    </div>
  );
};
