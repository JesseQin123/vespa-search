// Core data types
export interface Collection {
  id: number;
  name: string;
  status: CollectionStatus;
  date: string;
  image: string;
  type: string;
  createdBy?: string;
  description?: string;
}

export type CollectionStatus = 'Valid Indefinitely' | 'Expired' | string;

export interface AssetFile {
  id: number;
  name: string;
  type: 'video' | 'image' | 'document';
  size: string;
  updated: string;
  downloads?: number;
}

export interface Campaign {
  id: number;
  name: string;
  type: 'Email' | 'SMS' | 'Social';
  range: string;
  status?: 'Active' | 'Scheduled' | 'Completed';
}

export interface RetailerStats {
  name: string;
  views: number;
  downloads: number;
  rate: string;
  date: string;
}

export interface AnalyticsDataPoint {
  date: string;
  views: number;
  downloads: number;
}

// Search types
export interface SearchResult {
  id: string;
  content_type: 'text' | 'image';
  relevance: number;
  title: string;
  body?: string;
  url?: string;
  image_file_name?: string;
  created_at: number;
}

export interface SearchResponse {
  total_count: number;
  hits: SearchResult[];
}

export type ContentType = 'all' | 'text' | 'image';
export type RankingProfile = 'text_search' | 'image_search' | 'hybrid';

export interface SearchFilters {
  content_type: ContentType;
  ranking_profile: RankingProfile;
  limit: number;
}

export interface SearchState {
  query: string;
  filters: SearchFilters;
  results: SearchResult[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  isSearchActive: boolean;
}

// Upload types
export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

export interface UploadProgress {
  status: UploadStatus;
  progress: number;
  message?: string;
}

export interface UploadResult {
  success: boolean;
  document_id: string;
  title: string;
  body_length?: number;
  filename?: string;
  embedding_dimension?: number;
}

export interface IndexStats {
  text_documents: number;
  images: number;
  total: number;
}

// UI State types
export type ViewMode = 'grid' | 'list' | 'detail' | 'analytics' | 'placeholder' | 'product-detail';

export type NavigationItem =
  | 'Dashboard'
  | 'Brand Assets'
  | 'Campaign'
  | 'Retailers Management'
  | 'Analytics'
  | 'Settings';

export interface TabItem {
  id: string;
  label: string;
  active: boolean;
}

export interface FilterOption {
  id: string;
  label: string;
  value: string;
}

// Component Props types
export interface SidebarItemProps {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  active: boolean;
  onClick: () => void;
}

export interface StatusBadgeProps {
  status: CollectionStatus;
}

export interface ChartProps {
  data: AnalyticsDataPoint[];
}
