import { Test, TestingModule } from '@nestjs/testing';

describe('Example Unit Test', () => {
  describe('Basic assertions', () => {
    it('should pass a simple test', () => {
      expect(1 + 1).toBe(2);
    });

    it('should handle async operations', async () => {
      const result = await Promise.resolve(42);
      expect(result).toBe(42);
    });

    it('should work with objects', () => {
      const obj = { name: 'test', value: 123 };
      expect(obj).toEqual({
        name: 'test',
        value: 123,
      });
    });
  });

  describe('NestJS module testing', () => {
    it('should create a testing module', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          {
            provide: 'TEST_SERVICE',
            useValue: { test: () => 'test' },
          },
        ],
      }).compile();

      expect(module).toBeDefined();
      await module.close();
    });
  });
});
