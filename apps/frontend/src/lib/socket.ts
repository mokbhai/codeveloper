import { io, Socket } from 'socket.io-client';

// Define SocketEvent as a const object to avoid enum issues
const SocketEvent = {
  JOIN_PROJECT: 'join_project',
  LEAVE_PROJECT: 'leave_project',
  PROJECT_JOINED: 'project_joined',
  PROJECT_LEFT: 'project_left',
  TASK_UPDATE: 'task_update',
  TASK_STAGE_CHANGED: 'task_stage_changed',
  TASK_PROGRESS: 'task_progress',
  TASK_CREATED: 'task_created',
  TASK_DELETED: 'task_deleted',
  AGENT_LOG: 'agent_log',
  AGENT_STATUS_CHANGED: 'agent_status_changed',
  ERROR: 'error',
} as const;

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

export class SocketClient {
  private socket: Socket | null = null;
  private projectId: string | null = null;

  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });
  }

  disconnect(): void {
    if (this.projectId) {
      this.leaveProject();
    }
    this.socket?.disconnect();
    this.socket = null;
  }

  joinProject(projectId: string): void {
    if (!this.socket) {
      this.connect();
    }

    this.socket?.emit(SocketEvent.JOIN_PROJECT, { projectId });
    this.projectId = projectId;
  }

  leaveProject(): void {
    if (this.socket && this.projectId) {
      this.socket.emit(SocketEvent.LEAVE_PROJECT);
      this.projectId = null;
    }
  }

  onTaskUpdate(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.TASK_UPDATE, callback);
  }

  onTaskStageChanged(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.TASK_STAGE_CHANGED, callback);
  }

  onTaskProgress(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.TASK_PROGRESS, callback);
  }

  onTaskCreated(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.TASK_CREATED, callback);
  }

  onTaskDeleted(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.TASK_DELETED, callback);
  }

  onAgentStatusChanged(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.AGENT_STATUS_CHANGED, callback);
  }

  onAgentLog(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.AGENT_LOG, callback);
  }

  onError(callback: (data: unknown) => void): void {
    this.socket?.on(SocketEvent.ERROR, callback);
  }

  off(event: string, callback?: (data: unknown) => void): void {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  get currentProjectId(): string | null {
    return this.projectId;
  }
}

// Singleton instance
export const socketClient = new SocketClient();
