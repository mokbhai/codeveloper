export enum AgentType {
  SPEC = 'SPEC',
  PLANNER = 'PLANNER',
  CODER = 'CODER',
  REVIEWER = 'REVIEWER',
}

export interface Agent {
  id: string;
  type: AgentType;
  status: 'IDLE' | 'BUSY' | 'OFFLINE' | 'ERROR';
  currentTaskId: string | null;
  workerId: string | null;
  lastHeartbeat: Date;
  startedAt: Date;
}

export interface AgentHeartbeat {
  agentId: string;
  agentType: AgentType;
  status: 'IDLE' | 'BUSY' | 'OFFLINE' | 'ERROR';
  currentTaskId: string | null;
  timestamp: Date;
}

export interface AgentConfig {
  type: AgentType;
  maxRetries: number;
  timeout: number;
  memoryLimit: number;
  enabled: boolean;
}

export interface AgentMessage {
  id: string;
  agentId: string;
  type: MessageType;
  payload: unknown;
  timestamp: Date;
}

export enum MessageType {
  TASK_START = 'TASK_START',
  TASK_PROGRESS = 'TASK_PROGRESS',
  TASK_COMPLETE = 'TASK_COMPLETE',
  TASK_ERROR = 'TASK_ERROR',
  HEARTBEAT = 'HEARTBEAT',
  LOG = 'LOG',
}
