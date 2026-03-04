import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';

/**
 * Worker process entry point
 * Creates a standalone NestJS application context for running background jobs
 */
async function bootstrap() {
  const logger = new Logger('WorkerBootstrap');

  try {
    logger.log('Initializing worker process...');

    // Create an application context (standalone, without HTTP server)
    const app = await NestFactory.createApplicationContext(WorkerModule, {
      logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    });

    logger.log('Worker process initialized successfully');
    logger.log('Worker is now listening for jobs...');

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      logger.log('Received SIGTERM, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.log('Received SIGINT, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', error.stack);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection', reason);
    });
  } catch (error) {
    logger.error('Failed to initialize worker process', error instanceof Error ? error.stack : String(error));
    process.exit(1);
  }
}

// Start the worker process
bootstrap();
