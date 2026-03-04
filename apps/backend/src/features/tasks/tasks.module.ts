import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController, ProjectTasksController } from './tasks.controller';
import { QueueModule } from '../../core/queue/queue.module';

@Module({
  controllers: [TasksController, ProjectTasksController],
  providers: [TasksService],
  exports: [TasksService],
  imports: [QueueModule],
})
export class TasksModule {}
