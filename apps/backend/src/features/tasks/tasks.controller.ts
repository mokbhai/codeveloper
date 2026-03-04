import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, TaskActionDto } from './tasks.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll() {
    // Return all tasks across all projects
    return this.tasksService['prisma'].task.findMany({
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      include: {
        project: {
          select: {
            id: true,
            name: true,
            path: true,
          },
        },
      },
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}

@Controller('projects/:projectId/tasks')
export class ProjectTasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Param('projectId') projectId: string, @Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create({
      ...createTaskDto,
      projectId,
    });
  }

  @Get()
  findByProject(@Param('projectId') projectId: string) {
    return this.tasksService.findByProject(projectId);
  }

  @Get(':taskId')
  findOne(@Param('taskId') taskId: string) {
    return this.tasksService.findOne(taskId);
  }

  @Patch(':taskId')
  update(@Param('taskId') taskId: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(taskId, updateTaskDto);
  }

  @Delete(':taskId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('taskId') taskId: string) {
    return this.tasksService.remove(taskId);
  }

  @Post(':taskId/actions')
  @HttpCode(HttpStatus.OK)
  executeAction(
    @Param('taskId') taskId: string,
    @Body() taskActionDto: TaskActionDto,
  ) {
    return this.tasksService.executeAction(
      taskId,
      taskActionDto.action,
      taskActionDto.targetStage,
    );
  }

  @Post(':taskId/start')
  @HttpCode(HttpStatus.OK)
  start(@Param('taskId') taskId: string) {
    return this.tasksService.start(taskId);
  }

  @Post(':taskId/pause')
  @HttpCode(HttpStatus.OK)
  pause(@Param('taskId') taskId: string) {
    return this.tasksService.pause(taskId);
  }

  @Post(':taskId/resume')
  @HttpCode(HttpStatus.OK)
  resume(@Param('taskId') taskId: string) {
    return this.tasksService.resume(taskId);
  }

  @Patch(':taskId/stage')
  moveToStage(
    @Param('taskId') taskId: string,
    @Body('stage') stage: string,
  ) {
    return this.tasksService.moveToStage(taskId, stage as any);
  }
}
