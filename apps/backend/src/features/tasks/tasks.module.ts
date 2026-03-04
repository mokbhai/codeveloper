import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController, ProjectTasksController } from './tasks.controller';
import { QueueModule } from '../../core/queue/queue.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  controllers: [TasksController, ProjectTasksController],
  providers: [TasksService],
  exports: [TasksService],
  imports: [QueueModule, WebsocketModule],
})
export class TasksModule {}
