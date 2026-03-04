export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ApiKey {
  id: string;
  name: string;
  provider: string;
  endpoint: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
}

export interface CreateApiKeyDto {
  name: string;
  provider: string;
  endpoint?: string;
  key: string;
  isDefault?: boolean;
}

export interface UpdateApiKeyDto {
  name?: string;
  endpoint?: string;
  isActive?: boolean;
  isDefault?: boolean;
}

export enum ApiProvider {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  CUSTOM = 'custom',
}

export interface GlobalSettings {
  id: string;
  maxConcurrency: number;
  defaultProvider: string | null;
}
