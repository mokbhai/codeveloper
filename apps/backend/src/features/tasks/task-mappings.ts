import { TaskStage } from './tasks.dto';
import { JobType } from '../../core/queue/interfaces';

/**
 * Maps task stages to their corresponding job types for agent processing.
 * Returns null for stages that don't require agent processing.
 */
export const STAGE_TO_JOB_TYPE: Readonly<Record<TaskStage, JobType | null>> = {
  CREATING: null,
  BACKLOG: null,
  PLANNING: JobType.PLANNER_AGENT,
  CODING: JobType.CODER_AGENT,
  REVIEW: JobType.QA_REVIEWER_AGENT,
  HUMAN: null,
  COMPLETED: null,
  ARCHIVED: null,
} as const;

/**
 * Returns the job type for a given stage, or null if no agent should process it
 */
export function getJobTypeForStage(stage: TaskStage): JobType | null {
  return STAGE_TO_JOB_TYPE[stage] ?? null;
}

/**
 * Valid stage transitions for task workflow
 */
export const VALID_STAGE_TRANSITIONS: Readonly<Record<TaskStage, readonly TaskStage[]>> = {
  CREATING: [TaskStage.BACKLOG, TaskStage.PLANNING] as const,
  BACKLOG: [TaskStage.PLANNING, TaskStage.ARCHIVED] as const,
  PLANNING: [TaskStage.CODING, TaskStage.BACKLOG] as const,
  CODING: [TaskStage.REVIEW, TaskStage.PLANNING, TaskStage.HUMAN] as const,
  REVIEW: [TaskStage.CODING, TaskStage.HUMAN, TaskStage.COMPLETED] as const,
  HUMAN: [TaskStage.BACKLOG, TaskStage.PLANNING, TaskStage.CODING, TaskStage.REVIEW, TaskStage.COMPLETED] as const,
  COMPLETED: [TaskStage.ARCHIVED] as const,
  ARCHIVED: [] as const,
} as const;

/**
 * Checks if a stage transition is valid
 */
export function isValidStageTransition(from: TaskStage, to: TaskStage): boolean {
  const allowedTransitions = VALID_STAGE_TRANSITIONS[from];
  return allowedTransitions?.includes(to) ?? false;
}

/**
 * Returns the list of valid target stages from a given stage
 */
export function getValidTargetStages(stage: TaskStage): TaskStage[] {
  return [...(VALID_STAGE_TRANSITIONS[stage] ?? [])];
}
