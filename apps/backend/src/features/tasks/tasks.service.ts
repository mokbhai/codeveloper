import {
  Injectable,
  NotFoundException,
  Logger,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { QueueService } from '../../core/queue/queue.service';
import { JobType } from '../../core/queue/interfaces';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskStage,
  AgentStatus,
  TaskAction,
} from './tasks.dto';
import { Task } from '@prisma/client';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import {
  TaskUpdatePayload,
  TaskCreatedPayload,
  TaskDeletedPayload,
  TaskStageChangedPayload,
  AgentStatusChangedPayload,
} from '../websocket/interfaces';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService,
    private readonly websocketGateway: WebsocketGateway,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    try {
      // Ensure projectId is provided (required by Prisma)
      if (!createTaskDto.projectId) {
        throw new BadRequestException('projectId is required');
      }

      // Verify project exists
      const project = await this.prisma.project.findUnique({
        where: { id: createTaskDto.projectId },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID "${createTaskDto.projectId}" not found`);
      }

      const task = await this.prisma.task.create({
        data: {
          title: createTaskDto.title,
          description: createTaskDto.description,
          projectId: createTaskDto.projectId,
          isolation: createTaskDto.isolation || 'WORKTREE',
          priority: createTaskDto.priority ?? 0,
          stage: TaskStage.CREATING,
          agentStatus: AgentStatus.IDLE,
        },
      });

      this.logger.log(`Task created with ID: ${task.id}`);

      // Broadcast task created event
      this.websocketGateway.broadcastTaskCreated({
        taskId: task.id,
        projectId: task.projectId,
        title: task.title,
        description: task.description || undefined,
        stage: task.stage as TaskStage,
        priority: task.priority,
        createdAt: task.createdAt,
      } as TaskCreatedPayload);

      // Queue Spec Agent job
      await this.queueService.addAgentJob({
        jobType: JobType.SPEC_AGENT,
        projectId: task.projectId,
        taskId: task.id,
      });

      return task;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to create task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByProject(projectId: string): Promise<Task[]> {
    try {
      // Verify project exists
      await this.prisma.project.findUniqueOrThrow({
        where: { id: projectId },
      });

      return await this.prisma.task.findMany({
        where: { projectId },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch tasks for project: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<Task> {
    try {
      const task = await this.prisma.task.findUnique({
        where: { id },
      });

      if (!task) {
        throw new NotFoundException(`Task with ID "${id}" not found`);
      }

      return task;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    try {
      // Check if task exists
      await this.findOne(id);

      // Prevent direct modification of certain fields through general update
      const restrictedFields = ['retryCount'];
      const hasRestrictedField = Object.keys(updateTaskDto).some(key =>
        restrictedFields.includes(key)
      );

      if (hasRestrictedField) {
        throw new BadRequestException('Cannot update restricted fields directly');
      }

      const task = await this.prisma.task.update({
        where: { id },
        data: updateTaskDto,
      });

      this.logger.log(`Task updated: ${id}`);

      // Broadcast task update event
      this.websocketGateway.broadcastTaskUpdate({
        taskId: id,
        projectId: task.projectId,
        update: {
          ...updateTaskDto,
          updatedAt: new Date(),
        },
      } as TaskUpdatePayload);

      return task;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to update task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<Task> {
    try {
      // Check if task exists
      const task = await this.findOne(id);

      // Prevent deletion of running tasks
      if (task.agentStatus === AgentStatus.RUNNING) {
        throw new ConflictException('Cannot delete a running task. Pause it first.');
      }

      const deletedTask = await this.prisma.task.delete({
        where: { id },
      });

      this.logger.log(`Task deleted: ${id}`);

      // Broadcast task deleted event
      this.websocketGateway.broadcastTaskDeleted({
        taskId: id,
        projectId: deletedTask.projectId,
        deletedAt: new Date(),
      } as TaskDeletedPayload);

      return deletedTask;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to delete task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async start(id: string): Promise<Task> {
    try {
      const task = await this.findOne(id);

      if (task.agentStatus === AgentStatus.RUNNING) {
        throw new ConflictException('Task is already running');
      }

      if (task.agentStatus === AgentStatus.COMPLETED) {
        throw new BadRequestException('Cannot start a completed task');
      }

      const updatedTask = await this.prisma.task.update({
        where: { id },
        data: { agentStatus: AgentStatus.RUNNING },
      });

      this.logger.log(`Task started: ${id}`);

      // Broadcast agent status change
      this.websocketGateway.broadcastAgentStatusChanged({
        taskId: id,
        projectId: updatedTask.projectId,
        previousStatus: task.agentStatus,
        newStatus: AgentStatus.RUNNING,
        timestamp: new Date(),
      } as AgentStatusChangedPayload);

      // Queue the appropriate agent job based on the current stage
      const stageToJobType: Record<TaskStage, JobType | null> = {
        [TaskStage.CREATING]: null,
        [TaskStage.BACKLOG]: null,
        [TaskStage.PLANNING]: JobType.PLANNER_AGENT,
        [TaskStage.CODING]: JobType.CODER_AGENT,
        [TaskStage.REVIEW]: JobType.QA_REVIEWER_AGENT,
        [TaskStage.HUMAN]: null,
        [TaskStage.COMPLETED]: null,
        [TaskStage.ARCHIVED]: null,
      };

      const jobType = stageToJobType[task.stage as TaskStage];
      if (jobType) {
        await this.queueService.addAgentJob({
          jobType,
          projectId: updatedTask.projectId,
          taskId: updatedTask.id,
        });
        this.logger.log(`Queued ${jobType} job for task ${id}`);
      }

      return updatedTask;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(`Failed to start task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async pause(id: string): Promise<Task> {
    try {
      const task = await this.findOne(id);

      if (task.agentStatus !== AgentStatus.RUNNING) {
        throw new ConflictException('Can only pause running tasks');
      }

      const updatedTask = await this.prisma.task.update({
        where: { id },
        data: { agentStatus: AgentStatus.PAUSED },
      });

      this.logger.log(`Task paused: ${id}`);

      // Broadcast agent status change
      this.websocketGateway.broadcastAgentStatusChanged({
        taskId: id,
        projectId: updatedTask.projectId,
        previousStatus: task.agentStatus,
        newStatus: AgentStatus.PAUSED,
        timestamp: new Date(),
      } as AgentStatusChangedPayload);

      // TODO: Pause job processing when QueueModule is implemented (Task 9)

      return updatedTask;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to pause task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async resume(id: string): Promise<Task> {
    try {
      const task = await this.findOne(id);

      if (task.agentStatus !== AgentStatus.PAUSED) {
        throw new ConflictException('Can only resume paused tasks');
      }

      const updatedTask = await this.prisma.task.update({
        where: { id },
        data: { agentStatus: AgentStatus.RUNNING },
      });

      this.logger.log(`Task resumed: ${id}`);

      // Broadcast agent status change
      this.websocketGateway.broadcastAgentStatusChanged({
        taskId: id,
        projectId: updatedTask.projectId,
        previousStatus: task.agentStatus,
        newStatus: AgentStatus.RUNNING,
        timestamp: new Date(),
      } as AgentStatusChangedPayload);

      // TODO: Resume job processing when QueueModule is implemented (Task 9)

      return updatedTask;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to resume task: ${error.message}`, error.stack);
      throw error;
    }
  }

  async moveToStage(id: string, stage: TaskStage): Promise<Task> {
    try {
      const task = await this.findOne(id);

      // Validate stage transitions
      const validTransitions: Record<TaskStage, TaskStage[]> = {
        [TaskStage.CREATING]: [TaskStage.BACKLOG, TaskStage.PLANNING],
        [TaskStage.BACKLOG]: [TaskStage.PLANNING, TaskStage.ARCHIVED],
        [TaskStage.PLANNING]: [TaskStage.CODING, TaskStage.BACKLOG],
        [TaskStage.CODING]: [TaskStage.REVIEW, TaskStage.PLANNING, TaskStage.HUMAN],
        [TaskStage.REVIEW]: [TaskStage.CODING, TaskStage.HUMAN, TaskStage.COMPLETED],
        [TaskStage.HUMAN]: [TaskStage.BACKLOG, TaskStage.PLANNING, TaskStage.CODING, TaskStage.REVIEW, TaskStage.COMPLETED],
        [TaskStage.COMPLETED]: [TaskStage.ARCHIVED],
        [TaskStage.ARCHIVED]: [],
      };

      const allowedStages = validTransitions[task.stage as TaskStage] || [];

      if (!allowedStages.includes(stage as TaskStage)) {
        throw new BadRequestException(
          `Cannot transition from ${task.stage} to ${stage}. Valid transitions: ${allowedStages.join(', ')}`
        );
      }

      const updatedTask = await this.prisma.task.update({
        where: { id },
        data: {
          stage,
          // Auto-update agent status based on stage
          agentStatus: stage === TaskStage.COMPLETED ? AgentStatus.COMPLETED : task.agentStatus,
        },
      });

      this.logger.log(`Task moved to stage ${stage}: ${id}`);

      // Broadcast task stage change
      this.websocketGateway.broadcastTaskStageChanged({
        taskId: id,
        projectId: updatedTask.projectId,
        previousStage: task.stage,
        newStage: stage,
        timestamp: new Date(),
      } as TaskStageChangedPayload);

      // Queue appropriate agent job based on stage
      const stageToJobType: Record<TaskStage, JobType | null> = {
        [TaskStage.CREATING]: null,
        [TaskStage.BACKLOG]: null,
        [TaskStage.PLANNING]: JobType.PLANNER_AGENT,
        [TaskStage.CODING]: JobType.CODER_AGENT,
        [TaskStage.REVIEW]: JobType.QA_REVIEWER_AGENT,
        [TaskStage.HUMAN]: null,
        [TaskStage.COMPLETED]: null,
        [TaskStage.ARCHIVED]: null,
      };

      const jobType = stageToJobType[stage as TaskStage];
      if (jobType) {
        await this.queueService.addAgentJob({
          jobType,
          projectId: updatedTask.projectId,
          taskId: updatedTask.id,
        });
      }

      return updatedTask;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(`Failed to move task to stage: ${error.message}`, error.stack);
      throw error;
    }
  }

  async executeAction(id: string, action: TaskAction, targetStage?: TaskStage): Promise<Task> {
    try {
      switch (action) {
        case TaskAction.START:
          return this.start(id);
        case TaskAction.PAUSE:
          return this.pause(id);
        case TaskAction.RESUME:
          return this.resume(id);
        case TaskAction.MOVE_TO_STAGE:
          if (!targetStage) {
            throw new BadRequestException('targetStage is required for MOVE_TO_STAGE action');
          }
          return this.moveToStage(id, targetStage);
        default:
          throw new BadRequestException(`Unknown action: ${action}`);
      }
    } catch (error) {
      this.logger.error(`Failed to execute action ${action} on task ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }
}
