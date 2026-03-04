import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { TaskStage, IsolationMode, AgentStatus } from '@codeveloper/types';

// Re-export types from the shared package for convenience
export { TaskStage, IsolationMode, AgentStatus } from '@codeveloper/types';

// Legacy alias for backward compatibility
export const TaskIsolation = IsolationMode;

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
  @IsOptional()
  projectId?: string;

  @IsEnum(IsolationMode)
  @IsOptional()
  isolation?: IsolationMode;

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
