import { Process, Processor, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { CoderAgent, CODER_AGENT_CONFIG } from '../agents/coder.agent';
import { JobType, AgentJobData } from '../../core/queue/interfaces';
import { simpleGit } from 'simple-git';
import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs/promises';

/**
 * Job data for Coder Agent
 */
interface CoderAgentJobData extends AgentJobData {
  /** Optional: Specific subtask to work on */
  subtaskId?: string;
  /** Optional: Files to focus on */
  targetFiles?: string[];
}

/**
 * Processor for Coder Agent jobs
 * Handles implementation of code changes in isolated worktrees
 */
@Processor(JobType.CODER_AGENT)
export class CoderAgentProcessor {
  private readonly logger = new Logger(CoderAgentProcessor.name);
  private readonly loggerService: LoggerService;
  private readonly agent: CoderAgent;

  constructor(
    private readonly prisma: PrismaService,
  ) {
    this.loggerService = new LoggerService();
    this.agent = new CoderAgent(this.loggerService);
  }

  /**
   * Process Coder Agent jobs
   * Creates worktree, runs agent, updates subtask status
   */
  @Process(JobType.CODER_AGENT)
  async processCoderAgent(job: Job<CoderAgentJobData>): Promise<void> {
    const { projectId, taskId, subtaskId } = job.data;

    // Validate taskId is provided
    if (!taskId) {
      throw new Error('taskId is required for Coder Agent jobs');
    }

    this.logger.log(`Processing Coder Agent job for task ${taskId}`, {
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

      // 2. Create worktree for isolated implementation
      const worktreePath = await this.createWorktree(project.path, taskId);
      this.logger.log(`Created worktree at ${worktreePath}`);

      await job.updateProgress(30);

      // 3. Load relevant files for context
      const codeContext = await this.loadRelevantFiles(worktreePath, task);
      this.logger.debug(`Loaded context with ${codeContext.split('\n').length} lines`);

      await job.updateProgress(40);

      // 4. Prepare prompt variables
      const promptVars = {
        projectName: project.name,
        projectDescription: project.name, // Could be extended with project description
        taskTitle: task.title,
        taskDescription: task.description || '',
        plan: task.plan || '',
        codeContext,
        worktreePath,
      };

      await job.updateProgress(50);

      // 5. Execute Coder Agent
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

      await job.updateProgress(70);

      // 6. Apply code changes (in real implementation, this would parse agent output)
      // For now, the agent output contains the prompt for LLM
      this.logger.debug('Agent execution completed', {
        success: agentResult.success,
        executionTime: agentResult.executionTime,
      });

      await job.updateProgress(80);

      // 7. Update subtask status if provided
      if (subtaskId) {
        await this.updateSubtaskStatus(subtaskId, 'IMPLEMENTATION_COMPLETE');
        this.logger.log(`Updated subtask ${subtaskId} status`);
      }

      await job.updateProgress(90);

      // 8. Store implementation result
      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          implementation: agentResult.output,
          updatedAt: new Date(),
        },
      });

      await job.updateProgress(100);

      this.logger.log(`Coder Agent job completed successfully for task ${taskId}`);
    } catch (error) {
      this.logger.error(
        `Coder Agent job failed for task ${taskId}`,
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
   * Create a git worktree for isolated implementation
   * @param repoPath - Path to the main repository
   * @param taskId - Task ID for naming the worktree
   * @returns Path to the created worktree
   */
  private async createWorktree(repoPath: string, taskId: string): Promise<string> {
    const branchName = `task-${taskId.substring(0, 8)}`;
    const worktreeBasePath = path.join(os.tmpdir(), 'codeveloper-worktrees');
    const worktreePath = path.join(worktreeBasePath, taskId);

    try {
      // Ensure worktrees directory exists
      await fs.mkdir(worktreeBasePath, { recursive: true });

      // Clean up existing worktree if it exists
      try {
        await fs.rm(worktreePath, { recursive: true, force: true });
      } catch {
        // Ignore if doesn't exist
      }

      // Create new worktree using simple-git
      const git = simpleGit(repoPath);
      // simple-git uses worktrees() to manage worktrees
      await git.addConfig('core.bare', 'false'); // Ensure not bare
      await git.raw(['worktree', 'add', worktreePath, '-b', branchName]);

      this.logger.debug(`Created worktree: ${worktreePath} for branch: ${branchName}`);
      return worktreePath;
    } catch (error) {
      this.logger.error('Failed to create worktree', error instanceof Error ? error.stack : String(error));
      throw new Error(`Failed to create worktree: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Load relevant files for the task context
   * @param worktreePath - Path to the worktree
   * @param task - Task details
   * @returns Formatted code context string
   */
  private async loadRelevantFiles(worktreePath: string, task: any): Promise<string> {
    try {
      // For now, load key project files
      // In production, this would be more sophisticated based on the task
      const relevantPaths = [
        'src',
      ];

      const contextLines: string[] = [];

      for (const relativePath of relevantPaths) {
        const fullPath = path.join(worktreePath, relativePath);

        try {
          const stat = await fs.stat(fullPath);
          if (stat.isDirectory()) {
            // It's a directory - in production, would traverse it
            contextLines.push(`# Directory: ${relativePath}`);
          } else {
            // It's a file
            const content = await fs.readFile(fullPath, 'utf-8');
            contextLines.push(`# File: ${relativePath}`);
            contextLines.push(content.substring(0, 1000)); // Limit content size
          }
        } catch {
          // File/directory doesn't exist, skip
        }
      }

      return contextLines.join('\n\n');
    } catch (error) {
      this.logger.warn('Failed to load relevant files', {
        error: error instanceof Error ? error.message : String(error),
      });
      return '# No context available';
    }
  }

  /**
   * Update subtask status in the database
   * @param subtaskId - Subtask ID
   * @param status - New status
   */
  private async updateSubtaskStatus(subtaskId: string, status: string): Promise<void> {
    // This would update subtask status when subtasks are implemented
    // For now, this is a placeholder
    this.logger.debug(`Would update subtask ${subtaskId} to status ${status}`);
  }

  /**
   * Handler for when a job becomes active
   */
  @OnQueueActive()
  onActive(job: Job<CoderAgentJobData>): void {
    this.logger.log(`Coder Agent job ${job.id} started processing`);
  }

  /**
   * Handler for when a job completes successfully
   */
  @OnQueueCompleted()
  onCompleted(job: Job<CoderAgentJobData>): void {
    this.logger.log(`Coder Agent job ${job.id} completed successfully`);
  }

  /**
   * Handler for when a job fails
   */
  @OnQueueFailed()
  onFailed(job: Job<CoderAgentJobData> | undefined, error: Error): void {
    this.logger.error(
      `Coder Agent job ${job?.id} failed`,
      error.stack,
      { jobId: job?.id, taskId: job?.data.taskId }
    );
  }
}
