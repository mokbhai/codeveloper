// apps/backend/src/features/websocket/websocket.config.ts
import { registerAs } from '@nestjs/config';

export interface WebSocketConfig {
  corsOrigins: string | string[];
  credentials: boolean;
  transports: ('websocket' | 'polling')[];
}

export default registerAs(
  'websocket',
  (): WebSocketConfig => ({
    corsOrigins: process.env.CORS_ORIGINS?.split(',').map((origin) => origin.trim()) ||
      (process.env.NODE_ENV === 'production'
        ? [] // Fail fast in production if not configured
        : '*'), // Allow all in development
    credentials: true,
    transports: ['websocket', 'polling'],
  }),
);
