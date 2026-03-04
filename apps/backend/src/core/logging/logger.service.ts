import { Injectable, Scope } from '@nestjs/common';
import pino from 'pino';
import { LogContext, LogLevel } from './logger';

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService {
  private readonly logger: pino.Logger;
  private context: LogContext = {};

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      formatters: {
        level: (label) => {
          return { level: label };
        },
      },
      timestamp: pino.stdTimeFunctions.isoTime,
      ...(process.env.NODE_ENV === 'development' && {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname',
          },
        },
      }),
    });
  }

  setContext(context: LogContext): void {
    this.context = { ...this.context, ...context };
  }

  clearContext(): void {
    this.context = {};
  }

  log(message: string, context?: LogContext): void {
    this.logger.info(this.mergeContext(context), message);
  }

  error(message: string, trace?: string, context?: LogContext): void {
    const mergedContext = this.mergeContext(context);
    if (trace) {
      mergedContext.trace = trace;
    }
    this.logger.error(mergedContext, message);
  }

  warn(message: string, context?: LogContext): void {
    this.logger.warn(this.mergeContext(context), message);
  }

  debug(message: string, context?: LogContext): void {
    this.logger.debug(this.mergeContext(context), message);
  }

  verbose(message: string, context?: LogContext): void {
    this.logger.debug(this.mergeContext(context), message);
  }

  private mergeContext(context?: LogContext): LogContext {
    return { ...this.context, ...context };
  }
}
