import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue, Job, JobState } from 'bullmq';
import { LoggerService } from '../logging/logger.service';
import {
  JobType,
  AgentJobData,
  AgentJobOptions,
  JobStatus,
} from './interfaces';

/**
 * Audit log entry for tracking destructive operations
 */
export interface AuditLogEntry {
  action: string;
  jobId?: string;
  userId?: string;
  timestamp: Date;
  details?: Record<string, unknown>;
}

/**
 * Service for managing BullMQ queues for agent jobs.
 * Provides methods to add, monitor, and manage jobs across different agent types.
 */
@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly auditLog: AuditLogEntry[] = [];
  private readonly maxAuditLogSize = 1000;

  constructor(
    @InjectQueue('agents') private readonly agentsQueue: Queue,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext({ service: 'QueueService' });
  }

  /**
   * Initialize the queue service and setup event listeners.
   */
  async onModuleInit(): Promise<void> {
    this.logger.log('Queue service initializing');

    // Setup event listeners for the queue
    const events = ['waiting', 'active', 'completed', 'failed', 'stalled', 'progress', 'removed', 'added', 'cleaned'] as const;

    for (const event of events) {
      this.agentsQueue.on(event as any, (...args: any[]) => {
        switch (event) {
          case 'waiting':
          case 'active':
          case 'completed':
          case 'stalled': {
            const job: Job = args[0];
            this.logger.debug(`Job ${event}: ${job?.id}`, { jobId: job?.id, jobName: job?.name });
            break;
          }
          case 'failed': {
            const job: Job | undefined = args[0];
            const error: Error = args[1];
            this.logger.error(
              `Job failed: ${job?.id || 'unknown'}`,
              error?.stack,
              { jobId: job?.id, jobName: job?.name, error: error?.message },
            );
            break;
          }
          case 'progress': {
            const jobId: string = args[0];
            const progress: any = args[1];
            this.logger.debug(`Job progress: ${jobId} - ${JSON.stringify(progress)}`, {
              jobId,
              progress,
            });
            break;
          }
        }
      });
    }

    this.logger.log('Queue service initialized successfully');
  }

  /**
   * Cleanup when the module is destroyed.
   */
  async onModuleDestroy(): Promise<void> {
    this.logger.log('Queue service shutting down');
    await this.agentsQueue.close();
    this.logger.log('Queue service shut down successfully');
  }

  /**
   * Add a new agent job to the queue.
   *
   * @param jobData - The data for the agent job
   * @param options - Optional job configuration options
   * @returns The created job instance
   * @throws Error if job creation fails
   */
  async addAgentJob<T extends AgentJobData>(
    jobData: T,
    options?: AgentJobOptions,
  ): Promise<Job<T, unknown, string>> {
    try {
      this.logger.debug(
        `Adding ${jobData.jobType} job to queue`,
        {
          jobType: jobData.jobType,
          projectId: jobData.projectId,
          taskId: jobData.taskId,
        },
      );

      const job = await this.agentsQueue.add(
        jobData.jobType,
        jobData,
        {
          ...options,
          jobId: options?.jobId || this.generateJobId(jobData),
        },
      );

      this.logger.log(`Job added successfully: ${job.id}`, {
        jobId: job.id,
        jobType: jobData.jobType,
      });

      return job;
    } catch (error) {
      this.logger.error(
        `Failed to add ${jobData.jobType} job`,
        error instanceof Error ? error.stack : String(error),
        { jobData },
      );
      throw error;
    }
  }

  /**
   * Get the status of a specific job by its ID.
   *
   * @param jobId - The unique identifier of the job
   * @returns The job status information or null if not found
   */
  async getJobStatus(jobId: string): Promise<JobStatus | null> {
    try {
      const job = await this.agentsQueue.getJob(jobId);

      if (!job) {
        this.logger.warn(`Job not found: ${jobId}`, { jobId });
        return null;
      }

      const state = await job.getState();
      return this.mapJobToStatus(job, state);
    } catch (error) {
      this.logger.error(
        `Failed to get job status: ${jobId}`,
        error instanceof Error ? error.stack : String(error),
        { jobId },
      );
      throw error;
    }
  }

  /**
   * Get all active (currently processing) jobs in the queue.
   *
   * @param start - Optional: Start index for pagination (default: 0)
   * @param end - Optional: End index for pagination (default: 10)
   * @returns Array of active job statuses
   */
  async getActiveJobs(start = 0, end = 10): Promise<JobStatus[]> {
    try {
      const jobs = await this.agentsQueue.getActive(start, end);
      return jobs.map((job) => this.mapJobToStatus(job, 'active'));
    } catch (error) {
      this.logger.error(
        'Failed to get active jobs',
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  /**
   * Get all waiting (queued) jobs in the queue.
   *
   * @param start - Optional: Start index for pagination (default: 0)
   * @param end - Optional: End index for pagination (default: 10)
   * @returns Array of waiting job statuses
   */
  async getWaitingJobs(start = 0, end = 10): Promise<JobStatus[]> {
    try {
      const jobs = await this.agentsQueue.getWaiting(start, end);
      return jobs.map((job) => this.mapJobToStatus(job, 'waiting'));
    } catch (error) {
      this.logger.error(
        'Failed to get waiting jobs',
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  /**
   * Remove a job from the queue by its ID.
   * This works for jobs in any state (waiting, active, completed, failed, etc.).
   *
   * @param jobId - The unique identifier of the job to remove
   * @returns true if the job was removed, false if it wasn't found
   * @throws Error if removal fails
   */
  async removeJob(jobId: string): Promise<boolean> {
    try {
      const job = await this.agentsQueue.getJob(jobId);

      if (!job) {
        this.logger.warn(`Cannot remove - job not found: ${jobId}`, { jobId });
        return false;
      }

      await job.remove();
      this.logger.log(`Job removed: ${jobId}`, { jobId });
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to remove job: ${jobId}`,
        error instanceof Error ? error.stack : String(error),
        { jobId },
      );
      throw error;
    }
  }

  /**
   * Retry a failed job by adding it back to the queue.
   *
   * @param jobId - The unique identifier of the job to retry
   * @returns The new job instance created for retry
   * @throws Error if the original job is not found or retry fails
   */
  async retryJob(jobId: string): Promise<Job<AgentJobData, unknown, string>> {
    try {
      const job = await this.agentsQueue.getJob(jobId);

      if (!job) {
        throw new Error(`Job not found: ${jobId}`);
      }

      // Clone the job data and options
      const jobData = job.data as AgentJobData;
      const jobOptions = {
        priority: job.opts.priority,
        delay: 1000, // Wait 1 second before retry
        attempts: job.opts.attempts,
        backoff: job.opts.backoff,
      };

      // Add a new job with the same data
      const newJob = await this.agentsQueue.add(job.name, jobData, jobOptions);

      this.logger.log(`Job retry initiated: ${jobId} -> ${newJob.id}`, {
        originalJobId: jobId,
        newJobId: newJob.id,
      });

      return newJob;
    } catch (error) {
      this.logger.error(
        `Failed to retry job: ${jobId}`,
        error instanceof Error ? error.stack : String(error),
        { jobId },
      );
      throw error;
    }
  }

  /**
   * Get jobs by their state.
   *
   * @param state - The state to filter jobs by
   * @param start - Optional: Start index for pagination (default: 0)
   * @param end - Optional: End index for pagination (default: 10)
   * @returns Array of job statuses in the requested state
   */
  async getJobsByState(
    state: JobState,
    start = 0,
    end = 10,
  ): Promise<JobStatus[]> {
    try {
      const jobs = await this.agentsQueue.getJobs([state], start, end);
      return jobs.map((job) => this.mapJobToStatus(job, state));
    } catch (error) {
      this.logger.error(
        `Failed to get jobs by state: ${state}`,
        error instanceof Error ? error.stack : String(error),
        { state },
      );
      throw error;
    }
  }

  /**
   * Get queue statistics including job counts by state.
   *
   * @returns Object containing job counts for each state
   */
  async getQueueStats(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
    paused: number;
  }> {
    try {
      const counts = await this.agentsQueue.getJobCounts(
        'waiting',
        'active',
        'completed',
        'failed',
        'delayed',
        'paused',
      );

      return {
        waiting: counts.waiting || 0,
        active: counts.active || 0,
        completed: counts.completed || 0,
        failed: counts.failed || 0,
        delayed: counts.delayed || 0,
        paused: counts.paused || 0,
      };
    } catch (error) {
      this.logger.error(
        'Failed to get queue stats',
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  /**
   * Pause the queue (stop processing new jobs).
   */
  async pauseQueue(): Promise<void> {
    await this.agentsQueue.pause();
    this.logger.log('Queue paused');
  }

  /**
   * Resume the queue (start processing jobs again).
   */
  async resumeQueue(): Promise<void> {
    await this.agentsQueue.resume();
    this.logger.log('Queue resumed');
  }

  /**
   * Obliterate the queue (remove all jobs).
   * Use with caution - this cannot be undone.
   *
   * @param count - Optional: Upper limit for the number of jobs to remove (default: 1000)
   * @param confirmed - Must be true to actually execute (prevents accidental data loss)
   * @throws Error if confirmed is not true
   */
  async obliterateQueue(count = 1000, confirmed = false): Promise<void> {
    if (!confirmed) {
      throw new Error('obliterateQueue must be called with confirmed=true to prevent accidental data loss');
    }

    const stats = await this.getQueueStats();
    const totalJobs = Object.values(stats).reduce((a, b) => a + b, 0);

    await this.agentsQueue.obliterate({ force: true, count });

    this.logAudit('OBLITERATE_QUEUE', {
      previousStats: stats,
      totalJobsRemoved: totalJobs,
      maxCount: count,
    });

    this.logger.warn(`Queue obliterated (removed up to ${count} jobs)`, { count, previousStats: stats });
  }

  /**
   * Log an audit event for destructive operations.
   *
   * @param action - The action being performed
   * @param details - Optional details about the action
   * @param jobId - Optional job ID if relevant
   */
  logAudit(action: string, details?: Record<string, unknown>, jobId?: string): void {
    const entry: AuditLogEntry = {
      action,
      jobId,
      timestamp: new Date(),
      details,
    };

    this.auditLog.push(entry);

    // Keep audit log bounded
    if (this.auditLog.length > this.maxAuditLogSize) {
      this.auditLog.shift();
    }

    this.logger.log(`Audit: ${action}`, { jobId, ...details });
  }

  /**
   * Get recent audit log entries.
   *
   * @param limit - Maximum number of entries to return (default: 50)
   * @returns Array of recent audit log entries
   */
  getAuditLog(limit = 50): AuditLogEntry[] {
    return this.auditLog.slice(-limit);
  }

  /**
   * Generate a unique job ID based on job data.
   *
   * @param jobData - The job data to generate ID from
   * @returns A unique job identifier string
   * @private
   */
  private generateJobId(jobData: AgentJobData): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `${jobData.jobType}_${jobData.projectId}_${jobData.taskId || 'no-task'}_${timestamp}_${random}`;
  }

  /**
   * Map a BullMQ job to a JobStatus object.
   *
   * @param job - The BullMQ job to map
   * @param state - The current state of the job
   * @returns A JobStatus object
   * @private
   */
  private mapJobToStatus(job: Job, state: JobState | 'unknown'): JobStatus {
    return {
      id: job.id!,
      name: job.name as JobType,
      state: state === 'unknown' ? 'waiting' : (state as JobStatus['state']),
      createdAt: new Date(job.timestamp),
      processedOn: job.processedOn ? new Date(job.processedOn) : undefined,
      finishedOn: job.finishedOn ? new Date(job.finishedOn) : undefined,
      progress: job.progress as number | undefined,
      attemptsMade: job.attemptsMade,
      failedReason: job.failedReason,
      stacktrace: job.stacktrace,
      data: job.data as AgentJobData,
    };
  }
}
