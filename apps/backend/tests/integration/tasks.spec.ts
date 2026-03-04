import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from '../../src/tasks/tasks.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('Tasks Integration Tests', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of tasks', async () => {
      const mockTasks = [
        { id: '1', title: 'Test Task', description: 'Test Description', status: 'TODO' },
      ];
      jest.spyOn(prisma.task, 'findMany').mockResolvedValue(mockTasks as any);

      const result = await service.findAll();
      expect(result).toEqual(mockTasks);
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
