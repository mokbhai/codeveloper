import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { Task, CreateTaskDto, UpdateTaskDto } from '@codeveloper/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for auth if needed
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Task endpoints
  async getTasks(projectId: string): Promise<Task[]> {
    const response = await this.client.get(`/projects/${projectId}/tasks`);
    return response.data;
  }

  async getTask(taskId: string): Promise<Task> {
    const response = await this.client.get(`/tasks/${taskId}`);
    return response.data;
  }

  async createTask(dto: CreateTaskDto): Promise<Task> {
    const response = await this.client.post('/tasks', dto);
    return response.data;
  }

  async updateTask(taskId: string, dto: UpdateTaskDto): Promise<Task> {
    const response = await this.client.patch(`/tasks/${taskId}`, dto);
    return response.data;
  }

  async deleteTask(taskId: string): Promise<void> {
    await this.client.delete(`/tasks/${taskId}`);
  }

  // Project endpoints
  async getProjects(): Promise<any[]> {
    const response = await this.client.get('/projects');
    return response.data;
  }

  async getProject(projectId: string): Promise<any> {
    const response = await this.client.get(`/projects/${projectId}`);
    return response.data;
  }

  async createProject(dto: any): Promise<any> {
    const response = await this.client.post('/projects', dto);
    return response.data;
  }

  async updateProject(projectId: string, dto: any): Promise<any> {
    const response = await this.client.patch(`/projects/${projectId}`, dto);
    return response.data;
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}`);
  }
}

export const apiClient = new ApiClient();
