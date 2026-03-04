import { Process, Processor, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { ReviewAgent, REVIEW_AGENT_CONFIG } from '../agents/review.agent';
import { JobType, AgentJobData } from '../../core/queue/interfaces';
import { simpleGit } from 'simple-git';
import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs/promises';

/**
 * Job data for Review Agent
 */
interface ReviewAgentJobData extends AgentJobData {
  /** Optional: Specific subtask to review */
  subtaskId?: string;
  /** Optional: Worktree path containing changes to review */
  worktreePath?: string;
}

/**
 * Processor for Review Agent jobs
 * Reviews code changes and provides feedback
 */
@Processor(JobType.REVIEW_AGENT)
export class ReviewAgentProcessor {
  private readonly logger = new Logger(ReviewAgentProcessor.name);
  private readonly loggerService: LoggerService;
  private readonly agent: ReviewAgent;

  constructor(
    private readonly prisma: PrismaService,
  ) {
    this.loggerService = new LoggerService();
    this.agent = new ReviewAgent(this.loggerService);
  }

  /**
   * Process Review Agent jobs
   * Runs review agent, updates subtask with issues
   */
  @Process(JobType.REVIEW_AGENT)
  async processReviewAgent(job: Job<ReviewAgentJobData>): Promise<void> {
    const { projectId, taskId, subtaskId, worktreePath: providedWorktreePath } = job.data;

    // Validate taskId is provided
    if (!taskId) {
      throw new Error('taskId is required for Review Agent jobs');
    }

    this.logger.log(`Processing Review Agent job for task ${taskId}`, {
      jobId: job.id,
      projectId,
      taskId,
      subtaskId,
    });

    try {
      // Update job progress
      await job.updateProgress(10);

      // 1. Fetch project and task details
      const project = await this.prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        throw new Error(`Project not found: ${projectId}`);
      }

      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        throw new Error(`Task not found: ${taskId}`);
      }

      await job.updateProgress(20);

      // 2. Determine worktree path (use provided or create new one)
      let worktreePath = providedWorktreePath;
      if (!worktreePath) {
        worktreePath = await this.getWorktreePath(project.path, taskId);
        this.logger.debug(`Using worktree at ${worktreePath}`);
      }

      await job.updateProgress(30);

      // 3. Load changed files for review
      const changedFiles = await this.loadChangedFiles(worktreePath);
      this.logger.debug(`Loaded ${changedFiles.length} changed files for review`);

      await job.updateProgress(40);

      // 4. Format changed files for the prompt
      const changedFilesContent = this.formatChangedFiles(changedFiles);

      await job.updateProgress(50);

      // 5. Prepare prompt variables
      const promptVars = {
        projectName: project.name,
        projectDescription: project.name, // Could be extended with project description
        taskTitle: task.title,
        taskDescription: task.description || '',
        plan: task.plan || '',
        changedFiles: changedFilesContent,
        worktreePath,
      };

      await job.updateProgress(60);

      // 6. Execute Review Agent
      const agentResult = await this.agent.execute(
        {
          executionId: job.id as string,
          projectId,
          taskId,
          userId: 'system', // Would be actual user in production
          metadata: {
            worktreePath,
            subtaskId,
          },
        },
        promptVars
      );

      await job.updateProgress(80);

      // 7. Parse review result to extract issues and approval status
      const reviewResult = this.agent.parseReviewResult(agentResult.output);
      this.logger.debug('Review result parsed', {
        approved: reviewResult.approved,
        issuesCount: reviewResult.issues.length,
        suggestionsCount: reviewResult.suggestions.length,
      });

      // 8. Update subtask with review issues
      if (subtaskId) {
        await this.updateSubtaskWithReview(subtaskId, reviewResult);
        this.logger.log(`Updated subtask ${subtaskId} with review results`);
      }

      await job.updateProgress(90);

      // 9. Store review result (append to task implementation or create separate field)
      // For now, append to implementation field
      const reviewSummary = this.formatReviewSummary(reviewResult);
      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          implementation: (task.implementation || '') + '\n\n## Code Review\n\n' + reviewSummary,
          updatedAt: new Date(),
        },
      });

      await job.updateProgress(100);

      this.logger.log(`Review Agent job completed successfully for task ${taskId}`);
    } catch (error) {
      this.logger.error(
        `Review Agent job failed for task ${taskId}`,
        error instanceof Error ? error.stack : String(error),
        { jobId: job.id }
      );

      // Update task with error
      if (taskId) {
        await this.prisma.task.update({
          where: { id: taskId },
          data: {
            lastError: error instanceof Error ? error.message : String(error),
            agentStatus: 'ERROR',
          },
        });
      }

      throw error;
    }
  }

  /**
   * Get the worktree path for a task
   * @param repoPath - Path to the main repository
   * @param taskId - Task ID
   * @returns Path to the worktree
   */
  private async getWorktreePath(repoPath: string, taskId: string): Promise<string> {
    const worktreeBasePath = path.join(os.tmpdir(), 'codeveloper-worktrees');
    const worktreePath = path.join(worktreeBasePath, taskId);

    try {
      // Check if worktree exists
      await fs.access(worktreePath);
      return worktreePath;
    } catch {
      // Worktree doesn't exist, might need to create it
      // For review, we expect it to already exist from the coder agent
      throw new Error(`Worktree not found for task ${taskId}: ${worktreePath}`);
    }
  }

  /**
   * Load changed files from the worktree
   * @param worktreePath - Path to the worktree
   * @returns Array of changed files with their contents
   */
  private async loadChangedFiles(worktreePath: string): Promise<
    Array<{
      path: string;
      status: 'added' | 'modified' | 'deleted';
      content?: string;
    }>
  > {
    const changedFiles: Array<{
      path: string;
      status: 'added' | 'modified' | 'deleted';
      content?: string;
    }> = [];

    try {
      const git = simpleGit(worktreePath);

      // Get status of files
      const status = await git.status();

      // Process modified files
      for (const file of status.modified) {
        const fullPath = path.join(worktreePath, file);
        const content = await this.safeReadFile(fullPath);
        changedFiles.push({
          path: file,
          status: 'modified',
          content: content || undefined,
        });
      }

      // Process added files
      for (const file of [...status.created, ...status.not_added]) {
        const fullPath = path.join(worktreePath, file);
        const content = await this.safeReadFile(fullPath);
        changedFiles.push({
          path: file,
          status: 'added',
          content: content || undefined,
        });
      }

      // Process deleted files
      for (const file of status.deleted) {
        changedFiles.push({
          path: file,
          status: 'deleted',
        });
      }

      this.logger.debug(`Loaded ${changedFiles.length} changed files`);
      return changedFiles;
    } catch (error) {
      this.logger.error('Failed to load changed files', error instanceof Error ? error.stack : String(error));
      return changedFiles;
    }
  }

  /**
   * Safely read a file, returning null if it fails
   * @param filePath - Path to the file
   * @returns File content or null
   */
  private async safeReadFile(filePath: string): Promise<string | null> {
    try {
      return await fs.readFile(filePath, 'utf-8');
    } catch {
      return null;
    }
  }

  /**
   * Format changed files for inclusion in the prompt
   * @param changedFiles - Array of changed files
   * @returns Formatted string representation
   */
  private formatChangedFiles(
    changedFiles: Array<{
      path: string;
      status: 'added' | 'modified' | 'deleted';
      content?: string;
    }>
  ): string {
    const lines: string[] = [];

    for (const file of changedFiles) {
      lines.push(`### File: ${file.path} (${file.status})`);
      lines.push('```');

      if (file.content !== undefined) {
        // Limit content size for prompt
        const maxContentLength = 2000;
        const content = file.content.length > maxContentLength
          ? file.content.substring(0, maxContentLength) + '\n... (truncated)'
          : file.content;
        lines.push(content);
      } else {
        lines.push('(file deleted)');
      }

      lines.push('```');
      lines.push('');
    }

    return lines.join('\n');
  }

  /**
   * Format review result into a summary
   * @param reviewResult - Parsed review result
   * @returns Formatted summary string
   */
  private formatReviewSummary(reviewResult: {
    approved: boolean;
    issues: any[];
    suggestions: string[];
    summary: string;
  }): string {
    const lines: string[] = [];

    lines.push(`**Status:** ${reviewResult.approved ? 'APPROVED' : 'NEEDS REVISION'}`);
    lines.push('');
    lines.push(`**Summary:** ${reviewResult.summary}`);
    lines.push('');

    if (reviewResult.issues.length > 0) {
      lines.push(`**Issues Found:** ${reviewResult.issues.length}`);
      reviewResult.issues.forEach((issue, index) => {
        lines.push(`${index + 1}. [${issue.severity.toUpperCase()}] ${issue.title}`);
        if (issue.description) {
          lines.push(`   ${issue.description}`);
        }
      });
      lines.push('');
    }

    if (reviewResult.suggestions.length > 0) {
      lines.push(`**Suggestions:** ${reviewResult.suggestions.length}`);
      reviewResult.suggestions.forEach((suggestion, index) => {
        lines.push(`${index + 1}. ${suggestion}`);
      });
    }

    return lines.join('\n');
  }

  /**
   * Update subtask with review results
   * @param subtaskId - Subtask ID
   * @param reviewResult - Review result from agent
   */
  private async updateSubtaskWithReview(
    subtaskId: string,
    reviewResult: {
      approved: boolean;
      issues: any[];
      suggestions: string[];
      summary: string;
    }
  ): Promise<void> {
    // This would update subtask with review results when subtasks are implemented
    // For now, this is a placeholder
    this.logger.debug(`Would update subtask ${subtaskId} with review results`, {
      approved: reviewResult.approved,
      issuesCount: reviewResult.issues.length,
    });
  }

  /**
   * Handler for when a job becomes active
   */
  @OnQueueActive()
  onActive(job: Job<ReviewAgentJobData>): void {
    this.logger.log(`Review Agent job ${job.id} started processing`);
  }

  /**
   * Handler for when a job completes successfully
   */
  @OnQueueCompleted()
  onCompleted(job: Job<ReviewAgentJobData>): void {
    this.logger.log(`Review Agent job ${job.id} completed successfully`);
  }

  /**
   * Handler for when a job fails
   */
  @OnQueueFailed()
  onFailed(job: Job<ReviewAgentJobData> | undefined, error: Error): void {
    this.logger.error(
      `Review Agent job ${job?.id} failed`,
      error.stack,
      { jobId: job?.id, taskId: job?.data.taskId }
    );
  }
}
