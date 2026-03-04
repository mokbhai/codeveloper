export enum TaskStage {
  CREATING = 'CREATING',
  BACKLOG = 'BACKLOG',
  PLANNING = 'PLANNING',
  CODING = 'CODING',
  REVIEW = 'REVIEW',
  HUMAN = 'HUMAN',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum IsolationMode {
  WORKTREE = 'WORKTREE',
  DIRECT = 'DIRECT',
}

export enum AgentStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PAUSED = 'PAUSED',
}

export interface Subtask {
  id: string;
  title: string;
  description: string;
  dependencies: string[];
  blockedBy: string[];
  status: SubtaskStatus;
  retryCount: number;
  maxRetries: number;
  files: string[];
  contextScope: 'focused' | 'full';
  verification: string;
  acceptanceCriteria: string[];
  issues: SubtaskIssue[];
  implementation?: {
    filesChanged: string[];
    commits: string[];
    completedAt?: string;
  };
}

export enum SubtaskStatus {
  PENDING = 'pending',
  QUEUED = 'queued',
  RUNNING = 'running',
  REVIEWING = 'reviewing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface SubtaskIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  file?: string;
  line?: number;
}

export interface TaskSpec {
  content: string;
  complexity: 'low' | 'medium' | 'high';
  estimatedTokens: number;
  affectedFiles: string[];
}

export interface TaskPlan {
  content: string;
  subtasks: Subtask[];
}

export interface TaskImplementation {
  status: string;
  output: string;
  files: string[];
  completedAt?: string;
}

export interface QAResult {
  passed: boolean;
  issues: QAIssue[];
  summary: string;
}

export interface QAIssue {
  severity: 'error' | 'warning';
  category: string;
  message: string;
  file?: string;
  line?: number;
}

export interface CreateTaskDto {
  projectId: string;
  title: string;
  description?: string;
  isolation?: IsolationMode;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  stage?: TaskStage;
  priority?: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  stage: TaskStage;
  isolation: IsolationMode;
  branch: string | null;
  spec: TaskSpec | null;
  plan: TaskPlan | null;
  implementation: TaskImplementation | null;
  qaResult: QAResult | null;
  agentStatus: AgentStatus;
  workerId: string | null;
  retryCount: number;
  lastError: string | null;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}
