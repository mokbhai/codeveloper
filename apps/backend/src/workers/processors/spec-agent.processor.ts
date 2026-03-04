import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { JobType, AgentJobData } from '../../core/queue/interfaces';
import { SpecAgent, SpecAgentOutput } from '../agents/spec.agent';

/**
 * Spec Agent Processor
 *
 * Handles processing of SPEC_AGENT jobs:
 * - Refines task title and description
 * - Assesses task complexity
 * - Estimates token requirements
 * - Identifies affected files
 * - Updates task and moves to BACKLOG stage
 */
@Processor('agents')
export class SpecAgentProcessor {
  private readonly logger = new Logger(SpecAgentProcessor.name);
  private readonly agentLogger: LoggerService;

  constructor(
    private readonly prisma: PrismaService,
    private readonly loggerService: LoggerService,
  ) {
    this.agentLogger = loggerService;
  }

  /**
   * Process a Spec Agent job
   * @param job - The BullMQ job containing agent job data
   */
  @Process(JobType.SPEC_AGENT)
  async processSpecAgent(job: Job<AgentJobData>): Promise<void> {
    const { taskId, projectId } = job.data;

    if (!taskId) {
      throw new Error('taskId is required for Spec Agent processing');
    }

    this.logger.log(`Processing Spec Agent job for task ${taskId}`);
    job.updateProgress(10);

    try {
      // Fetch the task
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: {
          project: true,
        },
      });

      if (!task) {
        throw new Error(`Task ${taskId} not found`);
      }

      job.updateProgress(20);

      // Initialize the Spec Agent
      const specAgent = new SpecAgent(this.agentLogger);
      job.updateProgress(30);

      // Prepare prompt variables
      const promptVars = {
        projectName: task.project.name,
        projectDescription: '', // Project doesn't have description field
        taskTitle: task.title,
        taskDescription: task.description || '',
      };

      // Prepare agent context
      const agentContext = {
        executionId: job.id!,
        projectId,
        taskId,
        userId: 'system', // Project doesn't have userId, use system
      };

      job.updateProgress(40);

      // Execute the agent
      const result = await specAgent.execute(agentContext, promptVars);
      job.updateProgress(70);

      if (!result.success) {
        throw new Error(`Agent execution failed: ${result.error}`);
      }

      // Parse the spec output
      const specOutput: SpecAgentOutput = JSON.parse(result.output);
      job.updateProgress(80);

      // Store the spec output in the spec field and move to SPECIFICATION stage
      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          title: specOutput.refinedTitle,
          description: this.formatDescription(task.description || '', specOutput),
          stage: 'SPECIFICATION',
          agentStatus: 'IDLE',
          spec: JSON.stringify(specOutput),
        },
      });

      job.updateProgress(100);

      this.logger.log(`Spec Agent job completed for task ${taskId}`, {
        refinedTitle: specOutput.refinedTitle,
        complexity: specOutput.complexity,
        affectedFileCount: specOutput.affectedFiles.length,
      });
    } catch (error) {
      this.logger.error(
        `Spec Agent job failed for task ${taskId}: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined
      );

      // Update task with error information
      try {
        await this.prisma.task.update({
          where: { id: taskId },
          data: {
            lastError: error instanceof Error ? error.message : String(error),
            agentStatus: 'ERROR',
          },
        });
      } catch (updateError) {
        this.logger.error(`Failed to update task with error info: ${updateError}`);
      }

      throw error;
    }
  }

  /**
   * Formats the description with additional spec information
   * @param originalDescription - The original task description
   * @param specOutput - The spec agent output
   * @returns Formatted description string
   */
  private formatDescription(originalDescription: string, specOutput: SpecAgentOutput): string {
    const sections: string[] = [];

    // Preserve original description at the top
    if (originalDescription) {
      sections.push(`**Original Description:**`);
      sections.push(originalDescription);
      sections.push(''); // Empty line separator
    }

    // Add complexity information
    sections.push(`**Complexity:** ${specOutput.complexity}/10`);
    sections.push(`**Reasoning:** ${specOutput.complexityReasoning}`);
    sections.push(''); // Empty line separator

    // Add token estimate
    sections.push(`**Token Estimate:**`);
    sections.push(`- Input: ${specOutput.tokenEstimate.input}`);
    sections.push(`- Output: ${specOutput.tokenEstimate.output}`);
    sections.push(`- Total: ${specOutput.tokenEstimate.total}`);
    sections.push(`**Reasoning:** ${specOutput.tokenEstimate.reasoning}`);
    sections.push(''); // Empty line separator

    // Add affected files
    if (specOutput.affectedFiles.length > 0) {
      sections.push(`**Affected Files:**`);
      specOutput.affectedFiles.forEach((file) => {
        sections.push(`- \`${file.path}\` (${file.action}): ${file.reason}`);
      });
      sections.push(''); // Empty line separator
    }

    // Add additional considerations
    if (specOutput.additionalConsiderations.length > 0) {
      sections.push(`**Additional Considerations:**`);
      specOutput.additionalConsiderations.forEach((consideration) => {
        sections.push(`- ${consideration}`);
      });
    }

    return sections.join('\n');
  }

  /**
   * Hook called when a job becomes active
   */
  @OnQueueActive()
  onActive(job: Job<AgentJobData>) {
    this.logger.debug(`Processing Spec Agent job ${job.id}...`);
  }

  /**
   * Hook called when a job completes successfully
   */
  @OnQueueCompleted()
  onCompleted(job: Job<AgentJobData>) {
    this.logger.log(`Spec Agent job ${job.id} completed successfully`);
  }

  /**
   * Hook called when a job fails
   */
  @OnQueueFailed()
  onFailed(job: Job<AgentJobData>, error: Error) {
    this.logger.error(
      `Spec Agent job ${job?.id} failed: ${error.message}`,
      error.stack
    );
  }
}
