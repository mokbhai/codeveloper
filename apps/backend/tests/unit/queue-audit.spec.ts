import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { QueueService } from '../../src/core/queue/queue.service';
import { LoggerService } from '../../src/core/logging/logger.service';

describe('QueueService - Audit Logging', () => {
  let service: QueueService;
  let mockQueue: jest.Mocked<Queue>;

  beforeEach(async () => {
    mockQueue = {
      on: jest.fn(),
      close: jest.fn(),
      add: jest.fn(),
      getJob: jest.fn(),
      getActive: jest.fn().mockResolvedValue([]),
      getWaiting: jest.fn().mockResolvedValue([]),
      getJobs: jest.fn().mockResolvedValue([]),
      getJobCounts: jest.fn().mockResolvedValue({
        waiting: 0,
        active: 0,
        completed: 0,
        failed: 0,
        delayed: 0,
        paused: 0,
      }),
      pause: jest.fn(),
      resume: jest.fn(),
      obliterate: jest.fn(),
    } as unknown as jest.Mocked<Queue>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QueueService,
        LoggerService,
        { provide: getQueueToken('agents'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<QueueService>(QueueService);
  });

  afterEach(async () => {
    // Clean up
  });

  describe('obliterateQueue', () => {
    it('should throw error if called without confirmation', async () => {
      await expect(service.obliterateQueue(1000, false)).rejects.toThrow(
        'obliterateQueue must be called with confirmed=true to prevent accidental data loss'
      );
    });

    it('should throw error if confirmed parameter is undefined', async () => {
      await expect(service.obliterateQueue(1000)).rejects.toThrow(
        'obliterateQueue must be called with confirmed=true to prevent accidental data loss'
      );
    });

    it('should execute obliterate when confirmed=true', async () => {
      await service.obliterateQueue(1000, true);
      expect(mockQueue.obliterate).toHaveBeenCalledWith({ force: true, count: 1000 });
    });

    it('should use default count of 1000 when not specified', async () => {
      await service.obliterateQueue(undefined, true);
      expect(mockQueue.obliterate).toHaveBeenCalledWith({ force: true, count: 1000 });
    });
  });

  describe('audit log', () => {
    it('should log audit entries when obliterate is called', async () => {
      await service.obliterateQueue(1000, true);

      const auditLog = service.getAuditLog();
      expect(auditLog.length).toBeGreaterThan(0);
      expect(auditLog[0].action).toBe('OBLITERATE_QUEUE');
    });

    it('should include previous stats in audit log', async () => {
      mockQueue.getJobCounts.mockResolvedValueOnce({
        waiting: 5,
        active: 2,
        completed: 10,
        failed: 1,
        delayed: 0,
        paused: 0,
      });

      await service.obliterateQueue(1000, true);

      const auditLog = service.getAuditLog();
      expect(auditLog[0].details).toHaveProperty('previousStats');
      expect(auditLog[0].details?.previousStats).toEqual({
        waiting: 5,
        active: 2,
        completed: 10,
        failed: 1,
        delayed: 0,
        paused: 0,
      });
    });

    it('should include totalJobsRemoved in audit log', async () => {
      mockQueue.getJobCounts.mockResolvedValueOnce({
        waiting: 5,
        active: 2,
        completed: 10,
        failed: 1,
        delayed: 0,
        paused: 0,
      });

      await service.obliterateQueue(1000, true);

      const auditLog = service.getAuditLog();
      expect(auditLog[0].details).toHaveProperty('totalJobsRemoved', 18);
    });

    it('should include timestamp in audit log entries', async () => {
      await service.obliterateQueue(1000, true);

      const auditLog = service.getAuditLog();
      expect(auditLog[0].timestamp).toBeInstanceOf(Date);
    });

    it('should keep audit log bounded to max size', () => {
      // Add many entries
      for (let i = 0; i < 1100; i++) {
        (service as unknown as { logAudit: (action: string, details?: Record<string, unknown>) => void }).logAudit('TEST', { index: i });
      }

      const auditLog = service.getAuditLog(2000);
      expect(auditLog.length).toBeLessThanOrEqual(1000);
    });

    it('should return limited audit log entries based on limit parameter', async () => {
      // Add several entries
      for (let i = 0; i < 20; i++) {
        (service as unknown as { logAudit: (action: string, details?: Record<string, unknown>) => void }).logAudit('TEST', { index: i });
      }

      const auditLog = service.getAuditLog(5);
      expect(auditLog.length).toBe(5);
    });

    it('should return last N entries when limit is specified', () => {
      // Add several entries
      for (let i = 0; i < 10; i++) {
        (service as unknown as { logAudit: (action: string, details?: Record<string, unknown>) => void }).logAudit('TEST', { index: i });
      }

      const auditLog = service.getAuditLog(3);
      // Should get the last 3 entries (indices 7, 8, 9)
      expect(auditLog[0].details?.index).toBe(7);
      expect(auditLog[1].details?.index).toBe(8);
      expect(auditLog[2].details?.index).toBe(9);
    });

    it('should default to returning last 50 entries when no limit specified', async () => {
      // Add 60 entries
      for (let i = 0; i < 60; i++) {
        (service as unknown as { logAudit: (action: string, details?: Record<string, unknown>) => void }).logAudit('TEST', { index: i });
      }

      const auditLog = service.getAuditLog();
      expect(auditLog.length).toBe(50);
    });
  });
});
