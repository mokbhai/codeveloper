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
