import axios from 'axios';
import type {
  SearchResponse,
  SearchFilters,
  SearchResult,
  IndexStats,
  UploadResult,
} from '@/types';

// API base URL - uses Vite proxy in development
const API_BASE = '/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check response type
interface HealthStatus {
  status: string;
  vespa: {
    status: { code: string };
  };
  embedding_service: {
    status: string;
    device?: string;
    model?: string;
  };
}

// Search API
export const searchApi = {
  /**
   * Search for documents in Vespa
   */
  search: async (query: string, filters: SearchFilters): Promise<SearchResponse> => {
    const response = await apiClient.post<SearchResponse>('/search', {
      query,
      content_type: filters.content_type,
      ranking_profile: filters.ranking_profile,
      limit: filters.limit,
    });
    return response.data;
  },

  /**
   * Get a single document by ID
   */
  getDocument: async (id: string): Promise<SearchResult> => {
    const response = await apiClient.get(`/document/${id}`);
    const doc = response.data;
    return {
      id: doc.fields.id,
      content_type: doc.fields.content_type,
      relevance: 0,
      title: doc.fields.title,
      body: doc.fields.body,
      url: doc.fields.url,
      image_file_name: doc.fields.image_file_name,
      created_at: doc.fields.created_at,
    };
  },

  /**
   * Get indexing statistics
   */
  getStats: async (): Promise<IndexStats> => {
    const response = await apiClient.get<IndexStats>('/stats');
    return response.data;
  },

  /**
   * Health check for all services
   */
  healthCheck: async (): Promise<HealthStatus> => {
    const response = await apiClient.get<HealthStatus>('/health');
    return response.data;
  },
};

// Upload API
export const uploadApi = {
  /**
   * Upload a text document (PDF, DOCX, TXT)
   */
  uploadText: async (
    file: File,
    title?: string,
    url?: string,
    onProgress?: (progress: number) => void
  ): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    if (url) formData.append('url', url);

    const response = await apiClient.post<UploadResult>('/upload/text', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },

  /**
   * Upload an image (JPG, PNG, GIF, WebP)
   */
  uploadImage: async (
    file: File,
    title?: string,
    onProgress?: (progress: number) => void
  ): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);

    const response = await apiClient.post<UploadResult>('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 second timeout for image embedding
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },
};

// Helper to get image URL from filename
export const getImageUrl = (filename: string): string => {
  return `/uploads/${filename}`;
};

// Error handler helper
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      // Server responded with error
      return error.response.data?.message || error.response.data?.error || 'Server error occurred';
    } else if (error.request) {
      // Request made but no response
      return 'No response from server. Please check if services are running.';
    }
  }
  return 'An unexpected error occurred';
};

export default { searchApi, uploadApi, getImageUrl, handleApiError };
