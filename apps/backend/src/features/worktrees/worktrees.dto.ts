import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateWorktreeDto {
  @IsString()
  @IsNotEmpty()
  projectPath: string;

  @IsString()
  @IsNotEmpty()
  taskTitle: string;

  @IsString()
  @IsNotEmpty()
  taskId: string;
}

export class RemoveWorktreeDto {
  @IsString()
  @IsNotEmpty()
  projectPath: string;

  @IsString()
  @IsNotEmpty()
  taskTitle: string;
}

export class ListWorktreesDto {
  @IsString()
  @IsNotEmpty()
  projectPath: string;
}

export class MergeWorktreeDto {
  @IsString()
  @IsNotEmpty()
  projectPath: string;

  @IsString()
  @IsNotEmpty()
  worktreeBranch: string;

  @IsString()
  @IsNotEmpty()
  taskTitle: string;
}

export class GetStatusDto {
  @IsString()
  @IsNotEmpty()
  worktreePath: string;
}

export class WorktreeInfoDto {
  branch: string;
  path: string;
  commit?: string;
}

export class GitStatusDto {
  branch: string;
  current: string | null;
  tracking: string | null;
  files: Array<{
    path: string;
    status: string;
  }>;
  isClean: boolean;
}
