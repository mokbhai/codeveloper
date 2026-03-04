import { Process, Processor, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoggerService } from '../../core/logging/logger.service';
import { QueueService } from '../../core/queue/queue.service';
import { JobType, AgentJobData } from '../../core/queue/interfaces';
import { PlannerAgent, SubtaskPlan } from '../agents/planner.agent';
import { TaskStage } from '../../features/tasks/tasks.dto';

/**
 * Planner Agent Processor
 * Handles the processing of PLANNER_AGENT jobs.
 * Breaks down tasks into subtasks with dependencies and queues them for execution.
 */
@Processor(JobType.PLANNER_AGENT)
export class PlannerAgentProcessor {
  private readonly logger = new Logger(PlannerAgentProcessor.name);
  private readonly plannerAgent: PlannerAgent;

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService,
    private readonly loggerService: LoggerService,
  ) {
    this.plannerAgent = new PlannerAgent(this.loggerService);
  }

  /**
   * Main processor for PLANNER_AGENT jobs
   * @param job - The BullMQ job containing the agent job data
   */
  @Process(JobType.PLANNER_AGENT)
  async handlePlannerAgent(job: Job<AgentJobData>): Promise<void> {
    const { projectId, taskId } = job.data;

    if (!taskId) {
      throw new Error('taskId is required for Planner Agent job');
    }

    this.logger.log(`Processing Planner Agent job for task ${taskId}`);

    try {
      // Fetch the task with related project data
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: {
          project: true,
        },
      });

      if (!task) {
        throw new Error(`Task ${taskId} not found`);
      }

      if (!task.spec) {
        throw new Error(`Task ${taskId} has no specification. Cannot create plan.`);
      }

      // Prepare prompt variables
      const promptVars = {
        projectName: task.project.name,
        projectDescription: task.project.path || 'Local project',
        taskTitle: task.title,
        taskDescription: task.description || '',
        specification: task.spec,
      };

      // Prepare agent context
      const context = {
        executionId: job.id!,
        projectId,
        taskId,
        userId: task.projectId, // Using projectId as userId placeholder
        metadata: {
          jobType: JobType.PLANNER_AGENT,
        },
      };

      // Execute the planner agent
      const result = await this.plannerAgent.execute(context, promptVars);

      if (!result.success) {
        throw new Error(result.error || 'Planner agent execution failed');
      }

      // Extract subtasks from the result
      const subtasks = result.data?.subtasks as SubtaskPlan[];
      if (!subtasks || !Array.isArray(subtasks) || subtasks.length === 0) {
        throw new Error('No subtasks returned from planner agent');
      }

      this.logger.log(`Planner agent returned ${subtasks.length} subtasks`);

      // Calculate blockedBy for each subtask
      // We need to map the indices to actual subtask IDs after creation
      const subtaskIndexToId: Map<number, string> = new Map();

      // Create subtasks in the database
      const createdSubtasks = await this.prisma.$transaction(async (tx) => {
        const created = [];

        for (let i = 0; i < subtasks.length; i++) {
          const subtask = subtasks[i];

          const createdSubtask = await tx.subtask.create({
            data: {
              task: {
                connect: { id: taskId },
              },
              title: subtask.title,
              description: subtask.description,
              subject: subtask.subject,
              activeForm: subtask.activeForm,
              status: 'PENDING',
              blockedBy: JSON.stringify(subtask.blockedBy),
              blocks: '[]', // Will be updated after all subtasks are created
              codeContext: subtask.codeContext || null,
              priority: subtask.priority || 0,
            },
          });

          subtaskIndexToId.set(i, createdSubtask.id);
          created.push(createdSubtask);
        }

        // Now update the blocks field for each subtask
        for (let i = 0; i < created.length; i++) {
          const subtask = subtasks[i];
          const blocks: string[] = [];

          // Find which subtasks this one blocks
          for (let j = 0; j < subtasks.length; j++) {
            if (subtasks[j].blockedBy.includes(i)) {
              const blockedSubtaskId = subtaskIndexToId.get(j);
              if (blockedSubtaskId) {
                blocks.push(blockedSubtaskId);
              }
            }
          }

          await tx.subtask.update({
            where: { id: created[i].id },
            data: { blocks: JSON.stringify(blocks) },
          });
        }

        return created;
      });

      // Update the task with the plan
      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          plan: result.output,
          stage: TaskStage.IMPLEMENTATION,
          agentStatus: 'RUNNING',
        },
      });

      this.logger.log(
        `Task ${taskId} updated with plan and moved to IMPLEMENTATION stage. Created ${createdSubtasks.length} subtasks.`
      );

      // Queue the first batch of subtasks that have no dependencies
      const firstBatch = createdSubtasks.filter((st) => {
        const blockedBy = JSON.parse(st.blockedBy) as number[];
        return blockedBy.length === 0;
      });

      this.logger.log(`Queueing ${firstBatch.length} subtasks with no dependencies`);

      // Queue each subtask for the Coder Agent
      // TODO: This will be implemented when Coder Agent is created
      // For now, we just log which subtasks would be queued
      for (const subtask of firstBatch) {
        this.logger.debug(`Would queue subtask ${subtask.id}: ${subtask.subject}`, {
          subtaskId: subtask.id,
          subject: subtask.subject,
          priority: subtask.priority,
        });

        // When Coder Agent is implemented:
        // await this.queueService.addAgentJob({
        //   jobType: JobType.CODER_AGENT,
        //   projectId,
        //   taskId: subtask.id,
        //   context: {
        //     parentTaskId: taskId,
        //   },
        // });
      }

      this.logger.log(`Planner Agent job completed successfully for task ${taskId}`);
    } catch (error) {
      this.logger.error(
        `Planner Agent job failed for task ${taskId}: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined
      );

      // Update task with error
      try {
        await this.prisma.task.update({
          where: { id: taskId },
          data: {
            agentStatus: 'ERROR',
            lastError: error instanceof Error ? error.message : String(error),
          },
        });
      } catch (updateError) {
        this.logger.error(`Failed to update task status: ${updateError instanceof Error ? updateError.message : String(updateError)}`);
      }

      throw error;
    }
  }

  /**
   * Handler for when a job becomes active
   */
  @OnQueueActive()
  onActive(job: Job<AgentJobData>): void {
    this.logger.debug(`Processing Planner Agent job ${job.id}`, {
      taskId: job.data.taskId,
      projectId: job.data.projectId,
    });
  }

  /**
   * Handler for when a job completes successfully
   */
  @OnQueueCompleted()
  onCompleted(job: Job<AgentJobData>): void {
    this.logger.log(`Planner Agent job ${job.id} completed`, {
      taskId: job.data.taskId,
      projectId: job.data.projectId,
    });
  }

  /**
   * Handler for when a job fails
   */
  @OnQueueFailed()
  onFailed(job: Job<AgentJobData> | undefined, error: Error): void {
    this.logger.error(
      `Planner Agent job ${job?.id} failed: ${error.message}`,
      error.stack,
      {
        taskId: job?.data.taskId,
        projectId: job?.data.projectId,
      }
    );
  }
}
