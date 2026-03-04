import { JobsOptions } from 'bullmq';

/**
 * Enumeration of all available agent job types in the system.
 * Each enum value represents a specific type of agent that can process jobs.
 */
export enum JobType {
  /** Specification Agent - Analyzes requirements and creates detailed specs */
  SPEC_AGENT = 'spec_agent',
  /** Planner Agent - Creates implementation plans and breaks down tasks */
  PLANNER_AGENT = 'planner_agent',
  /** Coder Agent - Writes and implements code changes */
  CODER_AGENT = 'coder_agent',
  /** Review Agent - Reviews code changes and provides feedback */
  REVIEW_AGENT = 'review_agent',
  /** QA Reviewer Agent - Reviews and validates completed work */
  QA_REVIEWER_AGENT = 'qa_reviewer_agent',
  /** QA Fixer Agent - Fixes issues identified during QA review */
  QA_FIXER_AGENT = 'qa_fixer_agent',
}

/**
 * Base interface for agent job data.
 * All jobs sent to agents must extend this interface with their specific data requirements.
 */
export interface AgentJobData {
  /** The type of agent job to be executed */
  jobType: JobType;
  /** Unique identifier for the project this job belongs to */
  projectId: string;
  /** Optional: Unique identifier for the specific task within the project */
  taskId?: string;
  /** Optional: Additional context or parameters needed for job execution */
  context?: Record<string, unknown>;
}

/**
 * Extended job options for BullMQ with agent-specific configurations.
 * Extends the standard BullMQ JobsOptions interface.
 */
export interface AgentJobOptions extends JobsOptions {
  /** Optional: Priority level for the job (lower number = higher priority) */
  priority?: number;
  /** Optional: Unique identifier for deduplication */
  jobId?: string;
  /** Optional: Delay before job processing starts (in milliseconds) */
  delay?: number;
  /** Optional: Number of retry attempts if job fails */
  attempts?: number;
  /** Optional: Backoff strategy for retries */
  backoff?: {
    type: 'fixed' | 'exponential';
    delay: number;
  };
  /** Optional: Remove job after completion */
  removeOnComplete?: number | boolean;
  /** Optional: Remove job after failure */
  removeOnFail?: number | boolean;
}

/**
 * Status information for a job in the queue.
 */
export interface JobStatus {
  /** Unique identifier for the job */
  id: string;
  /** The name/type of the job */
  name: JobType;
  /** Current state of the job */
  state: 'waiting' | 'active' | 'completed' | 'failed' | 'delayed' | 'paused' | 'prioritized';
  /** Timestamp when the job was created */
  createdAt: Date;
  /** Optional: Timestamp when the job started processing */
  processedOn?: Date;
  /** Optional: Timestamp when the job finished */
  finishedOn?: Date;
  /** Optional: Progress percentage (0-100) */
  progress?: number;
  /** Optional: Number of attempts made */
  attemptsMade: number;
  /** Optional: Error message if job failed */
  failedReason?: string;
  /** Optional: Stack trace if job failed */
  stacktrace?: string[];
  /** Optional: Job data payload */
  data: AgentJobData;
}
