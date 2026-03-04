import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';

export enum TaskStage {
  CREATING = 'CREATING',
  SPECIFICATION = 'SPECIFICATION',
  PLANNING = 'PLANNING',
  IMPLEMENTATION = 'IMPLEMENTATION',
  QA = 'QA',
  COMPLETED = 'COMPLETED',
}

export enum TaskIsolation {
  WORKTREE = 'WORKTREE',
  BRANCH = 'BRANCH',
  FORK = 'FORK',
}

export enum AgentStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  ERROR = 'ERROR',
  COMPLETED = 'COMPLETED',
}

export enum TaskAction {
  START = 'START',
  PAUSE = 'PAUSE',
  RESUME = 'RESUME',
  MOVE_TO_STAGE = 'MOVE_TO_STAGE',
}

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  projectId: string;

  @IsEnum(TaskIsolation)
  @IsOptional()
  isolation?: TaskIsolation;

  @IsInt()
  @IsOptional()
  @Min(0)
  @Max(100)
  priority?: number;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStage)
  @IsOptional()
  stage?: TaskStage;

  @IsString()
  @IsOptional()
  branch?: string;

  @IsString()
  @IsOptional()
  spec?: string;

  @IsString()
  @IsOptional()
  plan?: string;

  @IsString()
  @IsOptional()
  implementation?: string;

  @IsString()
  @IsOptional()
  qaResult?: string;

  @IsEnum(AgentStatus)
  @IsOptional()
  agentStatus?: AgentStatus;

  @IsString()
  @IsOptional()
  workerId?: string;

  @IsString()
  @IsOptional()
  lastError?: string;

  @IsInt()
  @IsOptional()
  @Min(0)
  @Max(100)
  priority?: number;
}

export class TaskActionDto {
  @IsEnum(TaskAction)
  action: TaskAction;

  @IsEnum(TaskStage)
  @IsOptional()
  targetStage?: TaskStage;
}
