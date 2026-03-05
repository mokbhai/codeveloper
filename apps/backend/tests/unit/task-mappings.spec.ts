import {
  STAGE_TO_JOB_TYPE,
  getJobTypeForStage,
  VALID_STAGE_TRANSITIONS,
  isValidStageTransition,
  getValidTargetStages,
} from '../../src/features/tasks/task-mappings';
import { TaskStage } from '../../src/features/tasks/tasks.dto';
import { JobType } from '../../src/core/queue/interfaces';

describe('Task Mappings', () => {
  describe('STAGE_TO_JOB_TYPE', () => {
    it('should map PLANNING to PLANNER_AGENT', () => {
      expect(STAGE_TO_JOB_TYPE.PLANNING).toBe(JobType.PLANNER_AGENT);
    });

    it('should map CODING to CODER_AGENT', () => {
      expect(STAGE_TO_JOB_TYPE.CODING).toBe(JobType.CODER_AGENT);
    });

    it('should map REVIEW to QA_REVIEWER_AGENT', () => {
      expect(STAGE_TO_JOB_TYPE.REVIEW).toBe(JobType.QA_REVIEWER_AGENT);
    });

    it('should return null for non-agent stages', () => {
      expect(STAGE_TO_JOB_TYPE.CREATING).toBeNull();
      expect(STAGE_TO_JOB_TYPE.BACKLOG).toBeNull();
      expect(STAGE_TO_JOB_TYPE.HUMAN).toBeNull();
      expect(STAGE_TO_JOB_TYPE.COMPLETED).toBeNull();
      expect(STAGE_TO_JOB_TYPE.ARCHIVED).toBeNull();
    });
  });

  describe('getJobTypeForStage', () => {
    it('should return correct job type for valid stages', () => {
      expect(getJobTypeForStage(TaskStage.PLANNING)).toBe(JobType.PLANNER_AGENT);
      expect(getJobTypeForStage(TaskStage.CODING)).toBe(JobType.CODER_AGENT);
      expect(getJobTypeForStage(TaskStage.REVIEW)).toBe(JobType.QA_REVIEWER_AGENT);
    });

    it('should return null for stages that dont need agent processing', () => {
      expect(getJobTypeForStage(TaskStage.CREATING)).toBeNull();
      expect(getJobTypeForStage(TaskStage.BACKLOG)).toBeNull();
      expect(getJobTypeForStage(TaskStage.HUMAN)).toBeNull();
      expect(getJobTypeForStage(TaskStage.COMPLETED)).toBeNull();
      expect(getJobTypeForStage(TaskStage.ARCHIVED)).toBeNull();
    });

    it('should return null for unknown stages', () => {
      expect(getJobTypeForStage('UNKNOWN' as TaskStage)).toBeNull();
    });
  });

  describe('isValidStageTransition', () => {
    it('should allow valid transitions', () => {
      expect(isValidStageTransition(TaskStage.CREATING, TaskStage.BACKLOG)).toBe(true);
      expect(isValidStageTransition(TaskStage.CREATING, TaskStage.PLANNING)).toBe(true);
      expect(isValidStageTransition(TaskStage.PLANNING, TaskStage.CODING)).toBe(true);
      expect(isValidStageTransition(TaskStage.CODING, TaskStage.REVIEW)).toBe(true);
      expect(isValidStageTransition(TaskStage.REVIEW, TaskStage.COMPLETED)).toBe(true);
    });

    it('should deny invalid transitions', () => {
      expect(isValidStageTransition(TaskStage.CREATING, TaskStage.COMPLETED)).toBe(false);
      expect(isValidStageTransition(TaskStage.ARCHIVED, TaskStage.BACKLOG)).toBe(false);
      expect(isValidStageTransition(TaskStage.COMPLETED, TaskStage.PLANNING)).toBe(false);
    });

    it('should allow human stage to transition to multiple stages', () => {
      expect(isValidStageTransition(TaskStage.HUMAN, TaskStage.BACKLOG)).toBe(true);
      expect(isValidStageTransition(TaskStage.HUMAN, TaskStage.PLANNING)).toBe(true);
      expect(isValidStageTransition(TaskStage.HUMAN, TaskStage.CODING)).toBe(true);
      expect(isValidStageTransition(TaskStage.HUMAN, TaskStage.REVIEW)).toBe(true);
      expect(isValidStageTransition(TaskStage.HUMAN, TaskStage.COMPLETED)).toBe(true);
    });
  });

  describe('getValidTargetStages', () => {
    it('should return valid target stages for CREATING', () => {
      const targets = getValidTargetStages(TaskStage.CREATING);
      expect(targets).toContain(TaskStage.BACKLOG);
      expect(targets).toContain(TaskStage.PLANNING);
      expect(targets).toHaveLength(2);
    });

    it('should return empty array for ARCHIVED', () => {
      expect(getValidTargetStages(TaskStage.ARCHIVED)).toEqual([]);
    });

    it('should return multiple stages for HUMAN', () => {
      const targets = getValidTargetStages(TaskStage.HUMAN);
      expect(targets.length).toBeGreaterThan(3);
      expect(targets).toContain(TaskStage.COMPLETED);
      expect(targets).toContain(TaskStage.BACKLOG);
    });

    it('should return a copy of the array (not reference)', () => {
      const targets1 = getValidTargetStages(TaskStage.CREATING);
      const targets2 = getValidTargetStages(TaskStage.CREATING);
      expect(targets1).not.toBe(targets2);
      expect(targets1).toEqual(targets2);
    });
  });
});
