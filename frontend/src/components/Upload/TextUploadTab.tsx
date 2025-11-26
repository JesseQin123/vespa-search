import React, { useState, useRef, useCallback } from 'react';
import { FileText, Upload, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import type { UploadProgress } from '@/types';

interface TextUploadTabProps {
  progress: UploadProgress;
  onUpload: (file: File, title?: string, url?: string) => Promise<void>;
  onReset: () => void;
}

export const TextUploadTab: React.FC<TextUploadTabProps> = ({ progress, onUpload, onReset }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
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

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      onReset();
    }
  }, [onReset]);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        setFile(selectedFile);
        onReset();
      }
    },
    [onReset]
  );

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onReset();
  }, [onReset]);

  const handleSubmit = useCallback(async () => {
    if (!file) return;
    await onUpload(file, title || undefined, url || undefined);
  }, [file, title, url, onUpload]);

  const clearForm = useCallback(() => {
    setFile(null);
    setTitle('');
    setUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onReset();
  }, [onReset]);

  const isUploading = progress.status === 'uploading' || progress.status === 'processing';
  const isSuccess = progress.status === 'success';
  const isError = progress.status === 'error';

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : file
            ? 'border-green-300 bg-green-50'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={handleFileSelect}
          className="hidden"
        />

        {file ? (
          <div className="flex items-center justify-center gap-4">
            <FileText size={40} className="text-green-500" />
            <div className="text-left">
              <p className="font-medium text-slate-800">{file.name}</p>
              <p className="text-sm text-slate-500">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile();
              }}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <>
            <Upload size={40} className="mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600 font-medium">
              Drop your document here, or <span className="text-blue-600">browse</span>
            </p>
            <p className="text-sm text-slate-400 mt-2">
              Supports PDF, DOCX, TXT (max 10MB)
            </p>
          </>
        )}
      </div>

      {/* Optional Fields */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Title <span className="text-slate-400">(optional)</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a custom title for this document"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            disabled={isUploading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Source URL <span className="text-slate-400">(optional)</span>
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/source"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            disabled={isUploading}
          />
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
          <span className="flex-1 text-sm font-medium">{progress.message}</span>
          {isUploading && (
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
                Uploading...
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload Document
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
