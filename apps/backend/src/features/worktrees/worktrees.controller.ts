import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WorktreesService } from './worktrees.service';
import {
  CreateWorktreeDto,
  RemoveWorktreeDto,
  ListWorktreesDto,
  MergeWorktreeDto,
  GetStatusDto,
} from './worktrees.dto';

@Controller('worktrees')
export class WorktreesController {
  constructor(private readonly worktreesService: WorktreesService) {}

  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createWorktreeDto: CreateWorktreeDto) {
    return this.worktreesService.create(
      createWorktreeDto.projectPath,
      createWorktreeDto.taskTitle,
      createWorktreeDto.taskId,
    );
  }

  @Delete('remove')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Body() removeWorktreeDto: RemoveWorktreeDto) {
    return this.worktreesService.remove(
      removeWorktreeDto.projectPath,
      removeWorktreeDto.taskTitle,
    );
  }

  @Post('list')
  @HttpCode(HttpStatus.OK)
  async list(@Body() listWorktreesDto: ListWorktreesDto) {
    return this.worktreesService.list(listWorktreesDto.projectPath);
  }

  @Post('merge')
  @HttpCode(HttpStatus.OK)
  async mergeToMain(@Body() mergeWorktreeDto: MergeWorktreeDto) {
    return this.worktreesService.mergeToMain(
      mergeWorktreeDto.projectPath,
      mergeWorktreeDto.worktreeBranch,
      mergeWorktreeDto.taskTitle,
    );
  }

  @Post('status')
  @HttpCode(HttpStatus.OK)
  async getStatus(@Body() getStatusDto: GetStatusDto) {
    return this.worktreesService.getStatus(getStatusDto.worktreePath);
  }

  @Get('is-git-repo/:path')
  @HttpCode(HttpStatus.OK)
  async isGitRepository(@Body() body: { path: string }) {
    return {
      isGitRepo: await this.worktreesService.isGitRepository(body.path),
    };
  }
}
