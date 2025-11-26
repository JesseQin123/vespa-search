import { useState, useCallback } from 'react';
import type { UploadProgress, UploadResult, UploadStatus } from '@/types';
import { uploadApi, handleApiError } from '@/services/api';

interface UseUploadReturn {
  progress: UploadProgress;
  uploadText: (file: File, title?: string, url?: string) => Promise<UploadResult | null>;
  uploadImage: (file: File, title?: string) => Promise<UploadResult | null>;
  reset: () => void;
}

const INITIAL_PROGRESS: UploadProgress = {
  status: 'idle',
  progress: 0,
  message: undefined,
};

// File validation
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_TEXT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export function useUpload(): UseUploadReturn {
  const [progress, setProgress] = useState<UploadProgress>(INITIAL_PROGRESS);

  const setStatus = (status: UploadStatus, message?: string, progressValue?: number) => {
    setProgress({
      status,
      progress: progressValue ?? (status === 'success' ? 100 : progress.progress),
      message,
    });
  };

  const validateFile = (file: File, allowedTypes: string[]): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds 10MB limit (${(file.size / 1024 / 1024).toFixed(2)}MB)`;
    }
    if (!allowedTypes.includes(file.type)) {
      return `Invalid file type: ${file.type || 'unknown'}`;
    }
    return null;
  };

  const uploadText = useCallback(
    async (file: File, title?: string, url?: string): Promise<UploadResult | null> => {
      // Validate file
      const validationError = validateFile(file, ALLOWED_TEXT_TYPES);
      if (validationError) {
        setStatus('error', validationError);
        return null;
      }

      try {
        setStatus('uploading', 'Uploading document...', 0);

        const result = await uploadApi.uploadText(file, title, url, (uploadProgress) => {
          setProgress((prev) => ({
            ...prev,
            progress: uploadProgress,
            message: uploadProgress < 100 ? 'Uploading document...' : 'Processing...',
          }));
        });

        setStatus('success', 'Document uploaded successfully!', 100);
        return result;
      } catch (error) {
        setStatus('error', handleApiError(error));
        return null;
      }
    },
    []
  );

  const uploadImage = useCallback(async (file: File, title?: string): Promise<UploadResult | null> => {
    // Validate file
    const validationError = validateFile(file, ALLOWED_IMAGE_TYPES);
    if (validationError) {
      setStatus('error', validationError);
      return null;
    }

    try {
      setStatus('uploading', 'Uploading image...', 0);

      const result = await uploadApi.uploadImage(file, title, (uploadProgress) => {
        if (uploadProgress < 100) {
          setProgress((prev) => ({
            ...prev,
            progress: uploadProgress,
            message: 'Uploading image...',
          }));
        } else {
          setProgress((prev) => ({
            ...prev,
            status: 'processing',
            progress: uploadProgress,
            message: 'Generating embedding...',
          }));
        }
      });

      setStatus('success', 'Image uploaded successfully!', 100);
      return result;
    } catch (error) {
      setStatus('error', handleApiError(error));
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
  }, []);

  return {
    progress,
    uploadText,
    uploadImage,
    reset,
  };
}
