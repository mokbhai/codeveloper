import { Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigService } from '@nestjs/config';
import { QueueService } from './queue.service';
import { LoggerService } from '../logging/logger.service';

export * from './interfaces';
export * from './queue.service';

/**
 * BullMQ Queue Module for managing agent job queues.
 *
 * This module is decorated with @Global() to make it available across the entire application
 * without needing to import it in every feature module. It provides a centralized queue
 * management system for all agent-based job processing.
 *
 * Features:
 * - Redis-backed job queue with BullMQ
 * - Multiple agent job types (Spec, Planner, Coder, Review, QA)
 * - Automatic reconnection and retry logic
 * - Job state management and monitoring
 * - Event-driven architecture with listeners
 *
 * Environment Variables Required:
 * - REDIS_HOST: Redis server hostname (default: localhost)
 * - REDIS_PORT: Redis server port (default: 6379)
 * - REDIS_PASSWORD: Optional Redis password
 * - REDIS_DB: Redis database number (default: 0)
 *
 * Usage:
 * ```typescript
 * // Inject QueueService in any component
 * constructor(private readonly queueService: QueueService) {}
 *
 * // Add a job
 * await this.queueService.addAgentJob({
 *   jobType: JobType.SPEC_AGENT,
 *   projectId: 'project-123',
 *   taskId: 'task-456',
 *   context: { requirements: '...' }
 * });
 * ```
 */
@Global()
@Module({
  imports: [
    // Configure BullMQ with Redis connection
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get<string>('REDIS_PASSWORD'),
          db: configService.get<number>('REDIS_DB', 0),
          // Enable reconnecting on connection failure
          retryStrategy: (times: number) => {
            const delay = Math.min(times * 50, 2000);
            return delay;
          },
          // Maximum reconnection attempts
          maxRetriesPerRequest: 3,
        },
        // Default job options
        defaultJobOptions: {
          // Remove completed jobs after 24 hours (in seconds)
          removeOnComplete: {
            count: 1000,
            age: 86400,
          },
          // Remove failed jobs after 7 days (in seconds)
          removeOnFail: {
            count: 5000,
            age: 604800,
          },
          // Retry configuration
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
    }),
    // Register the agents queue for handling all agent job types
    BullModule.registerQueue({
      name: 'agents',
      defaultJobOptions: {
        // Jobs will remain in the completed set
        removeOnComplete: false,
        // Jobs will remain in the failed set
        removeOnFail: false,
      },
    }),
  ],
  providers: [
    QueueService,
    LoggerService,
  ],
  exports: [
    QueueService,
    BullModule,
  ],
})
export class QueueModule {}
