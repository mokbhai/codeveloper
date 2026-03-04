import { TaskStage, AgentStatus } from '../tasks/tasks.dto';

/**
 * WebSocket event types for real-time communication
 */
export enum SocketEvent {
  // Connection events
  JOIN_PROJECT = 'join_project',
  LEAVE_PROJECT = 'leave_project',
  PROJECT_JOINED = 'project_joined',
  PROJECT_LEFT = 'project_left',

  // Task events
  TASK_UPDATE = 'task_update',
  TASK_STAGE_CHANGED = 'task_stage_changed',
  TASK_PROGRESS = 'task_progress',
  TASK_CREATED = 'task_created',
  TASK_DELETED = 'task_deleted',

  // Agent events
  AGENT_LOG = 'agent_log',
  AGENT_STATUS_CHANGED = 'agent_status_changed',

  // Error events
  ERROR = 'error',
}

/**
 * Payload for task update events
 */
export interface TaskUpdatePayload {
  taskId: string;
  projectId: string;
  update: {
    title?: string;
    description?: string;
    stage?: TaskStage;
    agentStatus?: AgentStatus;
    branch?: string;
    spec?: string;
    plan?: string;
    implementation?: string;
    qaResult?: string;
    lastError?: string;
    workerId?: string;
    priority?: number;
    updatedAt: Date;
  };
}

/**
 * Payload for task stage change events
 */
export interface TaskStageChangedPayload {
  taskId: string;
  projectId: string;
  previousStage: TaskStage;
  newStage: TaskStage;
  timestamp: Date;
}

/**
 * Payload for task progress events
 */
export interface TaskProgressPayload {
  taskId: string;
  projectId: string;
  stage: TaskStage;
  agentStatus: AgentStatus;
  progress: {
    currentStep?: string;
    percentage?: number;
    message?: string;
  };
  timestamp: Date;
}

/**
 * Payload for agent log events
 */
export interface AgentLogPayload {
  taskId: string;
  projectId: string;
  agentType: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

/**
 * Payload for join/leave project events
 */
export interface ProjectEventPayload {
  projectId: string;
  clientId: string;
  timestamp: Date;
}

/**
 * Payload for task created events
 */
export interface TaskCreatedPayload {
  taskId: string;
  projectId: string;
  title: string;
  description?: string;
  stage: TaskStage;
  priority: number;
  createdAt: Date;
}

/**
 * Payload for task deleted events
 */
export interface TaskDeletedPayload {
  taskId: string;
  projectId: string;
  deletedAt: Date;
}

/**
 * Payload for agent status changed events
 */
export interface AgentStatusChangedPayload {
  taskId: string;
  projectId: string;
  previousStatus: AgentStatus;
  newStatus: AgentStatus;
  timestamp: Date;
}

/**
 * Payload for error events
 */
export interface ErrorPayload {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
  timestamp: Date;
}

/**
 * Message structure for WebSocket communication
 */
export interface SocketMessage<T = unknown> {
  event: SocketEvent;
  data: T;
  timestamp: Date;
}

/**
 * Client information stored in the gateway
 */
export interface ConnectedClient {
  id: string;
  projectId: string | null;
  connectedAt: Date;
}
