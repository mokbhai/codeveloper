import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from '../core/queue/queue.module';
import { PrismaModule } from '../core/prisma/prisma.module';
import { LoggerModule } from '../core/logging/logger.module';
import { SpecAgentProcessor } from './processors/spec-agent.processor';
import { PlannerAgentProcessor } from './processors/planner-agent.processor';
import { CoderAgentProcessor } from './processors/coder-agent.processor';
import { ReviewAgentProcessor } from './processors/review-agent.processor';

/**
 * Worker Module
 * Configures the worker process with all necessary dependencies
 * Handles background job processing through Bull queues
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Core modules (QueueModule already configures the 'agents' queue)
    QueueModule,
    PrismaModule,
    LoggerModule,
  ],
  providers: [
    // Agent processors
    SpecAgentProcessor,
    PlannerAgentProcessor,
    CoderAgentProcessor,
    ReviewAgentProcessor,
  ],
})
export class WorkerModule {}
