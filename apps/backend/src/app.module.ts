import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { LoggerModule } from './core/logging/logger.module';
import { QueueModule } from './core/queue/queue.module';
import { ProjectsModule } from './features/projects/projects.module';
import { ApiKeysModule } from './features/api-keys/api-keys.module';
import { TasksModule } from './features/tasks/tasks.module';
import { WebsocketModule } from './features/websocket/websocket.module';
import { WorktreesModule } from './features/worktrees/worktrees.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    LoggerModule,
    QueueModule,
    ProjectsModule,
    ApiKeysModule,
    TasksModule,
    WebsocketModule,
    WorktreesModule,
  ],
})
export class AppModule {}
