import React, { useState, useRef, useCallback } from 'react';
import { Image as ImageIcon, Upload, X, CheckCircle, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import type { UploadProgress } from '@/types';

interface ImageUploadTabProps {
  progress: UploadProgress;
  onUpload: (file: File, title?: string) => Promise<void>;
  onReset: () => void;
}

export const ImageUploadTab: React.FC<ImageUploadTabProps> = ({ progress, onUpload, onReset }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const createPreview = useCallback((selectedFile: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile && droppedFile.type.startsWith('image/')) {
        setFile(droppedFile);
        createPreview(droppedFile);
        onReset();
      }
    },
    [createPreview, onReset]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        setFile(selectedFile);
        createPreview(selectedFile);
        onReset();
      }
    },
    [createPreview, onReset]
  );

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onReset();
  }, [onReset]);

  const handleSubmit = useCallback(async () => {
    if (!file) return;
    await onUpload(file, title || undefined);
  }, [file, title, onUpload]);

  const clearForm = useCallback(() => {
    setFile(null);
    setPreview(null);
    setTitle('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onReset();
  }, [onReset]);

  const isUploading = progress.status === 'uploading' || progress.status === 'processing';
  const isProcessing = progress.status === 'processing';
  const isSuccess = progress.status === 'success';
  const isError = progress.status === 'error';

  return (
    <div className="space-y-6">
      {/* Drop Zone / Preview */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl overflow-hidden transition-all cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : file
            ? 'border-green-300'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-64 object-contain bg-slate-100"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile();
              }}
              className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md text-slate-400 hover:text-red-500 transition-colors"
            >
              <X size={18} />
            </button>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
              <p className="text-white font-medium text-sm truncate">{file?.name}</p>
              <p className="text-white/70 text-xs">
                {file && (file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <ImageIcon size={40} className="mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600 font-medium">
              Drop your image here, or <span className="text-blue-600">browse</span>
            </p>
            <p className="text-sm text-slate-400 mt-2">
              Supports JPG, PNG, GIF, WebP (max 10MB)
            </p>
          </div>
        )}
      </div>

      {/* Title Field */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Title <span className="text-slate-400">(optional)</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a custom title for this image"
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          disabled={isUploading}
        />
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-xl">
        <Sparkles size={20} className="text-purple-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-purple-700">AI-Powered Embedding</p>
          <p className="text-xs text-purple-600 mt-1">
            Your image will be processed by CLIP to generate a semantic embedding, enabling powerful
            visual search capabilities.
          </p>
        </div>
      </div>

      {/* Progress/Status Message */}
      {(isUploading || isSuccess || isError) && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl ${
            isError
              ? 'bg-red-50 text-red-700'
              : isSuccess
              ? 'bg-green-50 text-green-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {isUploading && <Loader2 size={20} className="animate-spin" />}
          {isSuccess && <CheckCircle size={20} />}
          {isError && <AlertCircle size={20} />}
          <span className="flex-1 text-sm font-medium">
            {isProcessing ? 'Generating embedding with CLIP...' : progress.message}
          </span>
          {isUploading && !isProcessing && (
            <span className="text-sm font-bold">{progress.progress}%</span>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        {isSuccess ? (
          <button
            onClick={clearForm}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Upload Another
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!file || isUploading}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {isProcessing ? 'Processing...' : 'Uploading...'}
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload Image
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
