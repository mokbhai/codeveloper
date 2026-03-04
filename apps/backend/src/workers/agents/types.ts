/**
 * Configuration interface for agents
 * Defines how an agent should be configured and executed
 */
export interface AgentConfig {
  /** Unique identifier for the agent */
  id: string;
  /** Human-readable name of the agent */
  name: string;
  /** Description of what the agent does */
  description: string;
  /** Version of the agent */
  version: string;
  /** Maximum number of retry attempts */
  maxRetries?: number;
  /** Timeout in milliseconds for agent execution */
  timeout?: number;
}

/**
 * Context provided to agents during execution
 * Contains all necessary information for the agent to perform its task
 */
export interface AgentContext {
  /** Unique identifier for this execution */
  executionId: string;
  /** ID of the project being worked on */
  projectId: string;
  /** ID of the task being processed */
  taskId: string;
  /** User ID who initiated the task */
  userId: string;
  /** Additional metadata specific to the execution */
  metadata?: Record<string, unknown>;
}

/**
 * Variables available for prompt template rendering
 * These values can be injected into prompt templates
 */
export interface PromptVars {
  /** Project name */
  projectName?: string;
  /** Project description */
  projectDescription?: string;
  /** Task title */
  taskTitle?: string;
  /** Task description */
  taskDescription?: string;
  /** Code context or relevant code snippets */
  codeContext?: string;
  /** File path being processed */
  filePath?: string;
  /** Previous execution results for chained agents */
  previousResults?: string;
  /** Additional custom variables */
  [key: string]: string | undefined;
}

/**
 * Result returned by agent execution
 * Contains the output and metadata about the execution
 */
export interface AgentResult {
  /** Whether the execution was successful */
  success: boolean;
  /** Main output content from the agent */
  output: string;
  /** Additional data returned by the agent */
  data?: Record<string, unknown>;
  /** Error message if execution failed */
  error?: string;
  /** Stack trace if error occurred */
  stackTrace?: string;
  /** Time taken to execute in milliseconds */
  executionTime: number;
  /** Timestamp of execution completion */
  completedAt: Date;
}
