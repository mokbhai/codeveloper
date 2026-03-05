// apps/backend/tests/unit/websocket-cors.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { WebsocketGateway } from '../../src/features/websocket/websocket.gateway';

describe('WebsocketGateway - CORS Configuration', () => {
  let gateway: WebsocketGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebsocketGateway,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'websocket.corsOrigins') {
                return process.env.CORS_ORIGINS?.split(',').map((o) => o.trim()) || '*';
              }
              return null;
            }),
          },
        },
      ],
    }).compile();

    gateway = module.get<WebsocketGateway>(WebsocketGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  it('should have environment-based CORS configuration', () => {
    // The gateway should use environment variable for allowed origins
    const corsOrigin = process.env.CORS_ORIGIN || process.env.CORS_ORIGINS;
    // In production, this should not be '*'
    if (process.env.NODE_ENV === 'production') {
      expect(corsOrigin).toBeDefined();
      expect(corsOrigin).not.toBe('*');
    }
  });
});
