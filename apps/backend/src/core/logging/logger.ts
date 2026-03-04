export interface LogContext {
  correlationId?: string;
  taskId?: string;
  projectId?: string;
  stage?: string;
  subtaskId?: string;
  [key: string]: any;
}

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context: LogContext;
}
