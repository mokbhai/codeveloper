import { io, type Socket } from 'socket.io-client';
import type {
  TaskUpdatePayload,
  TaskStageChangedPayload,
  TaskProgressPayload,
  TaskCreatedPayload,
  TaskDeletedPayload,
  AgentLogPayload,
  AgentStatusChangedPayload,
  ProjectEventPayload,
  ErrorPayload,
} from '@codeveloper/types';
import { SocketEvent } from '@codeveloper/types';
import { API_BASE_URL } from './api/client';

/**
 * WebSocket Service Configuration
 */
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || API_BASE_URL;
const WS_PATH = '/socket.io/';
const WS_RECONNECT_ATTEMPTS = 5;
const WS_RECONNECT_DELAY = 1000;
const WS_RECONNECT_DELAY_MAX = 5000;

/**
 * Event handler types
 */
export type TaskUpdateHandler = (payload: TaskUpdatePayload) => void;
export type TaskStageChangedHandler = (payload: TaskStageChangedPayload) => void;
export type TaskProgressHandler = (payload: TaskProgressPayload) => void;
export type TaskCreatedHandler = (payload: TaskCreatedPayload) => void;
export type TaskDeletedHandler = (payload: TaskDeletedPayload) => void;
export type AgentLogHandler = (payload: AgentLogPayload) => void;
export type AgentStatusChangedHandler = (payload: AgentStatusChangedPayload) => void;
export type ProjectJoinedHandler = (payload: ProjectEventPayload) => void;
export type ProjectLeftHandler = (payload: ProjectEventPayload) => void;
export type ErrorHandler = (payload: ErrorPayload) => void;

/**
 * Connection state
 */
export const ConnectionState = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  RECONNECTING: 'reconnecting',
  ERROR: 'error',
} as const;

export type ConnectionState = (typeof ConnectionState)[keyof typeof ConnectionState];

/**
 * WebSocket Service for real-time updates
 *
 * Features:
 * - Automatic reconnection with exponential backoff
 * - Project-specific room subscriptions
 * - Type-safe event handlers
 * - Connection state management
 * - Error handling and recovery
 */
export class WebSocketService {
  private socket: Socket | null = null;
  private currentProjectId: string | null = null;
  private connectionState: ConnectionState = ConnectionState.DISCONNECTED;
  private reconnectAttempts = 0;
  private isManualDisconnect = false;

  // Event handlers
  private taskUpdateHandlers: Set<TaskUpdateHandler> = new Set();
  private taskStageChangedHandlers: Set<TaskStageChangedHandler> = new Set();
  private taskProgressHandlers: Set<TaskProgressHandler> = new Set();
  private taskCreatedHandlers: Set<TaskCreatedHandler> = new Set();
  private taskDeletedHandlers: Set<TaskDeletedHandler> = new Set();
  private agentLogHandlers: Set<AgentLogHandler> = new Set();
  private agentStatusChangedHandlers: Set<AgentStatusChangedHandler> = new Set();
  private projectJoinedHandlers: Set<ProjectJoinedHandler> = new Set();
  private projectLeftHandlers: Set<ProjectLeftHandler> = new Set();
  private errorHandlers: Set<ErrorHandler> = new Set();
  private connectionStateHandlers: Set<(state: ConnectionState) => void> = new Set();

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.socket?.connected) {
      console.warn('[WebSocket] Already connected');
      return;
    }

    this.setConnectionState(ConnectionState.CONNECTING);
    this.isManualDisconnect = false;

    this.socket = io(WS_BASE_URL, {
      path: WS_PATH,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: WS_RECONNECT_ATTEMPTS,
      reconnectionDelay: WS_RECONNECT_DELAY,
      reconnectionDelayMax: WS_RECONNECT_DELAY_MAX,
      timeout: WS_RECONNECT_DELAY_MAX,
    });

    this.setupEventListeners();
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isManualDisconnect = true;

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.currentProjectId = null;
    this.setConnectionState(ConnectionState.DISCONNECTED);
    this.reconnectAttempts = 0;
  }

  /**
   * Join a project room to receive project-specific updates
   */
  joinProject(projectId: string): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] Cannot join project: not connected');
      return;
    }

    this.currentProjectId = projectId;
    this.socket.emit(SocketEvent.JOIN_PROJECT, { projectId });
  }

  /**
   * Leave the current project room
   */
  leaveProject(): void {
    if (!this.socket?.connected || !this.currentProjectId) {
      return;
    }

    this.socket.emit(SocketEvent.LEAVE_PROJECT);
    this.currentProjectId = null;
  }

  /**
   * Get the current project ID
   */
  getCurrentProjectId(): string | null {
    return this.currentProjectId;
  }

  /**
   * Get the current connection state
   */
  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  /**
   * Check if connected to the server
   */
  isConnected(): boolean {
    return this.connectionState === ConnectionState.CONNECTED;
  }

  /**
   * Setup socket event listeners
   */
  private setupEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected to server');
      this.setConnectionState(ConnectionState.CONNECTED);
      this.reconnectAttempts = 0;

      // Re-join project if we were in one
      if (this.currentProjectId) {
        this.socket?.emit(SocketEvent.JOIN_PROJECT, { projectId: this.currentProjectId });
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[WebSocket] Disconnected from server:', reason);

      if (this.isManualDisconnect) {
        this.setConnectionState(ConnectionState.DISCONNECTED);
      } else {
        this.setConnectionState(ConnectionState.RECONNECTING);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
      this.setConnectionState(ConnectionState.ERROR);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= WS_RECONNECT_ATTEMPTS) {
        console.error('[WebSocket] Max reconnection attempts reached');
        this.setConnectionState(ConnectionState.DISCONNECTED);
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('[WebSocket] Reconnected after', attemptNumber, 'attempts');
      this.setConnectionState(ConnectionState.CONNECTED);
      this.reconnectAttempts = 0;
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log('[WebSocket] Reconnection attempt', attemptNumber);
      this.setConnectionState(ConnectionState.RECONNECTING);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('[WebSocket] Reconnection failed');
      this.setConnectionState(ConnectionState.ERROR);
    });

    // Project events
    this.socket.on(SocketEvent.PROJECT_JOINED, (payload: ProjectEventPayload) => {
      console.log('[WebSocket] Joined project:', payload.projectId);
      this.projectJoinedHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.PROJECT_LEFT, (payload: ProjectEventPayload) => {
      console.log('[WebSocket] Left project:', payload.projectId);
      this.projectLeftHandlers.forEach((handler) => handler(payload));
    });

    // Task events
    this.socket.on(SocketEvent.TASK_UPDATE, (payload: TaskUpdatePayload) => {
      this.taskUpdateHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.TASK_STAGE_CHANGED, (payload: TaskStageChangedPayload) => {
      this.taskStageChangedHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.TASK_PROGRESS, (payload: TaskProgressPayload) => {
      this.taskProgressHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.TASK_CREATED, (payload: TaskCreatedPayload) => {
      this.taskCreatedHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.TASK_DELETED, (payload: TaskDeletedPayload) => {
      this.taskDeletedHandlers.forEach((handler) => handler(payload));
    });

    // Agent events
    this.socket.on(SocketEvent.AGENT_LOG, (payload: AgentLogPayload) => {
      this.agentLogHandlers.forEach((handler) => handler(payload));
    });

    this.socket.on(SocketEvent.AGENT_STATUS_CHANGED, (payload: AgentStatusChangedPayload) => {
      this.agentStatusChangedHandlers.forEach((handler) => handler(payload));
    });

    // Error events
    this.socket.on(SocketEvent.ERROR, (payload: ErrorPayload) => {
      console.error('[WebSocket] Error received:', payload);
      this.errorHandlers.forEach((handler) => handler(payload));
    });
  }

  /**
   * Set connection state and notify listeners
   */
  private setConnectionState(state: ConnectionState): void {
    if (this.connectionState !== state) {
      this.connectionState = state;
      this.connectionStateHandlers.forEach((handler) => handler(state));
    }
  }

  /**
   * Subscribe to task updates
   */
  onTaskUpdate(handler: TaskUpdateHandler): () => void {
    this.taskUpdateHandlers.add(handler);
    return () => this.taskUpdateHandlers.delete(handler);
  }

  /**
   * Subscribe to task stage changes
   */
  onTaskStageChanged(handler: TaskStageChangedHandler): () => void {
    this.taskStageChangedHandlers.add(handler);
    return () => this.taskStageChangedHandlers.delete(handler);
  }

  /**
   * Subscribe to task progress updates
   */
  onTaskProgress(handler: TaskProgressHandler): () => void {
    this.taskProgressHandlers.add(handler);
    return () => this.taskProgressHandlers.delete(handler);
  }

  /**
   * Subscribe to task creation events
   */
  onTaskCreated(handler: TaskCreatedHandler): () => void {
    this.taskCreatedHandlers.add(handler);
    return () => this.taskCreatedHandlers.delete(handler);
  }

  /**
   * Subscribe to task deletion events
   */
  onTaskDeleted(handler: TaskDeletedHandler): () => void {
    this.taskDeletedHandlers.add(handler);
    return () => this.taskDeletedHandlers.delete(handler);
  }

  /**
   * Subscribe to agent logs
   */
  onAgentLog(handler: AgentLogHandler): () => void {
    this.agentLogHandlers.add(handler);
    return () => this.agentLogHandlers.delete(handler);
  }

  /**
   * Subscribe to agent status changes
   */
  onAgentStatusChanged(handler: AgentStatusChangedHandler): () => void {
    this.agentStatusChangedHandlers.add(handler);
    return () => this.agentStatusChangedHandlers.delete(handler);
  }

  /**
   * Subscribe to project joined events
   */
  onProjectJoined(handler: ProjectJoinedHandler): () => void {
    this.projectJoinedHandlers.add(handler);
    return () => this.projectJoinedHandlers.delete(handler);
  }

  /**
   * Subscribe to project left events
   */
  onProjectLeft(handler: ProjectLeftHandler): () => void {
    this.projectLeftHandlers.add(handler);
    return () => this.projectLeftHandlers.delete(handler);
  }

  /**
   * Subscribe to error events
   */
  onError(handler: ErrorHandler): () => void {
    this.errorHandlers.add(handler);
    return () => this.errorHandlers.delete(handler);
  }

  /**
   * Subscribe to connection state changes
   */
  onConnectionStateChange(handler: (state: ConnectionState) => void): () => void {
    this.connectionStateHandlers.add(handler);
    // Immediately call with current state
    handler(this.connectionState);
    return () => this.connectionStateHandlers.delete(handler);
  }

  /**
   * Remove all event listeners
   */
  removeAllListeners(): void {
    this.taskUpdateHandlers.clear();
    this.taskStageChangedHandlers.clear();
    this.taskProgressHandlers.clear();
    this.taskCreatedHandlers.clear();
    this.taskDeletedHandlers.clear();
    this.agentLogHandlers.clear();
    this.agentStatusChangedHandlers.clear();
    this.projectJoinedHandlers.clear();
    this.projectLeftHandlers.clear();
    this.errorHandlers.clear();
    this.connectionStateHandlers.clear();
  }
}

/**
 * Create a singleton instance of the WebSocket service
 */
export const websocketService = new WebSocketService();
