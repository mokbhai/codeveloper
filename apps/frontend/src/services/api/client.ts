import axios from 'axios';
import type {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  ApiKey,
  CreateApiKeyDto,
  UpdateApiKeyDto,
  ApiResponse,
} from '@codeveloper/types';

/**
 * API Configuration
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const API_TIMEOUT = 30000; // 30 seconds

/**
 * Create and configure Axios instance for API calls
 *
 * Features:
 * - Request/response interceptors for error handling
 * - Automatic token attachment (if using auth)
 * - Consistent error handling
 * - Type-safe API methods
 */
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Add auth token if available (for future authentication)
      const token = localStorage.getItem('auth_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error: AxiosError<ApiResponse>) => {
      // Handle common error scenarios
      if (error.response) {
        // Server responded with error status
        const { status, data } = error.response;

        switch (status) {
          case 401:
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
            break;
          case 403:
            console.error('Access forbidden:', data?.error?.message);
            break;
          case 404:
            console.error('Resource not found:', data?.error?.message);
            break;
          case 500:
            console.error('Server error:', data?.error?.message);
            break;
          default:
            console.error('API error:', data?.error?.message || error.message);
        }
      } else if (error.request) {
        // Request made but no response received
        console.error('Network error - no response received');
      } else {
        // Error in request configuration
        console.error('Request error:', error.message);
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

/**
 * Axios instance for all API calls
 */
const apiClient = createAxiosInstance();

/**
 * Projects API
 *
 * Methods for managing projects
 */
export const projectsApi = {
  /**
   * Get all projects
   */
  getAll: async (): Promise<Project[]> => {
    const response = await apiClient.get<Project[]>('/projects');
    return response.data;
  },

  /**
   * Get a single project by ID
   */
  getById: async (id: string): Promise<Project> => {
    const response = await apiClient.get<Project>(`/projects/${id}`);
    return response.data;
  },

  /**
   * Create a new project
   */
  create: async (data: CreateProjectDto): Promise<Project> => {
    const response = await apiClient.post<Project>('/projects', data);
    return response.data;
  },

  /**
   * Update an existing project
   */
  update: async (id: string, data: UpdateProjectDto): Promise<Project> => {
    const response = await apiClient.patch<Project>(`/projects/${id}`, data);
    return response.data;
  },

  /**
   * Delete a project
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },

  /**
   * Get tasks for a specific project
   */
  getTasks: async (projectId: string): Promise<Task[]> => {
    const response = await apiClient.get<Task[]>(`/projects/${projectId}/tasks`);
    return response.data;
  },

  /**
   * Create a task for a specific project
   */
  createTask: async (projectId: string, data: Omit<CreateTaskDto, 'projectId'>): Promise<Task> => {
    const response = await apiClient.post<Task>(`/projects/${projectId}/tasks`, data);
    return response.data;
  },
};

/**
 * Tasks API
 *
 * Methods for managing tasks
 */
export const tasksApi = {
  /**
   * Get all tasks across all projects
   */
  getAll: async (): Promise<Task[]> => {
    const response = await apiClient.get<Task[]>('/tasks');
    return response.data;
  },

  /**
   * Get a single task by ID
   */
  getById: async (id: string): Promise<Task> => {
    const response = await apiClient.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Create a new task
   */
  create: async (data: CreateTaskDto): Promise<Task> => {
    const response = await apiClient.post<Task>('/tasks', data);
    return response.data;
  },

  /**
   * Update an existing task
   */
  update: async (id: string, data: UpdateTaskDto): Promise<Task> => {
    const response = await apiClient.patch<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  /**
   * Delete a task
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },

  /**
   * Start a task
   */
  start: async (taskId: string): Promise<Task> => {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/start`);
    return response.data;
  },

  /**
   * Pause a task
   */
  pause: async (taskId: string): Promise<Task> => {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/pause`);
    return response.data;
  },

  /**
   * Resume a paused task
   */
  resume: async (taskId: string): Promise<Task> => {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/resume`);
    return response.data;
  },

  /**
   * Move task to a specific stage
   */
  moveToStage: async (taskId: string, stage: string): Promise<Task> => {
    const response = await apiClient.patch<Task>(`/tasks/${taskId}/stage`, null, {
      params: { stage },
    });
    return response.data;
  },

  /**
   * Execute a task action
   */
  executeAction: async (
    taskId: string,
    action: string,
    targetStage?: string
  ): Promise<Task> => {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/actions`, {
      action,
      targetStage,
    });
    return response.data;
  },
};

/**
 * API Keys API
 *
 * Methods for managing API keys
 */
export const apiKeysApi = {
  /**
   * Get all API keys
   */
  getAll: async (): Promise<ApiKey[]> => {
    const response = await apiClient.get<ApiKey[]>('/api-keys');
    return response.data;
  },

  /**
   * Get a single API key by ID
   */
  getById: async (id: string): Promise<ApiKey> => {
    const response = await apiClient.get<ApiKey>(`/api-keys/${id}`);
    return response.data;
  },

  /**
   * Get default API key for a provider
   */
  getDefault: async (provider: string): Promise<ApiKey> => {
    const response = await apiClient.get<ApiKey>(`/api-keys/default/${provider}`);
    return response.data;
  },

  /**
   * Create a new API key
   */
  create: async (data: CreateApiKeyDto): Promise<ApiKey> => {
    const response = await apiClient.post<ApiKey>('/api-keys', data);
    return response.data;
  },

  /**
   * Update an existing API key
   */
  update: async (id: string, data: UpdateApiKeyDto): Promise<ApiKey> => {
    const response = await apiClient.patch<ApiKey>(`/api-keys/${id}`, data);
    return response.data;
  },

  /**
   * Set an API key as default for its provider
   */
  setDefault: async (id: string): Promise<ApiKey> => {
    const response = await apiClient.patch<ApiKey>(`/api-keys/${id}/set-default`);
    return response.data;
  },

  /**
   * Delete an API key
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api-keys/${id}`);
  },
};

/**
 * Export the API client instance for custom requests
 */
export { apiClient };

/**
 * Export API base URL for WebSocket connection
 */
export { API_BASE_URL };
