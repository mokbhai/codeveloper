import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from '../core/queue/queue.module';
import { PrismaModule } from '../core/prisma/prisma.module';
import { LoggerModule } from '../core/logging/logger.module';

/**
 * Placeholder processor for spec agent
 * This will be implemented in a future task
 */
class SpecAgentProcessor {
  constructor() {
    // Placeholder for future implementation
  }
}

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
    // Placeholder processors - will be replaced with actual implementations
    SpecAgentProcessor,
  ],
})
export class WorkerModule {}
