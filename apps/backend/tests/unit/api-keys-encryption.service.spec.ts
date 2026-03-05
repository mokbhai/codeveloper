// apps/backend/tests/unit/api-keys-encryption.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ApiKeysService } from '../../src/features/api-keys/api-keys.service';
import { PrismaService } from '../../src/core/prisma/prisma.service';
import { EncryptionService } from '../../src/core/encryption/encryption.service';
import { ApiKey } from '@prisma/client';

describe('ApiKeysService - Encryption', () => {
  let service: ApiKeysService;
  let prisma: { apiKey: Record<string, jest.Mock> };
  let encryption: EncryptionService;

  beforeEach(async () => {
    process.env.ENCRYPTION_KEY = 'test-encryption-key-32-characters!';

    const mockPrisma = {
      apiKey: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApiKeysService,
        { provide: PrismaService, useValue: mockPrisma },
        EncryptionService,
      ],
    }).compile();

    service = module.get<ApiKeysService>(ApiKeysService);
    prisma = module.get(PrismaService);
    encryption = module.get(EncryptionService);
  });

  afterEach(() => {
    delete process.env.ENCRYPTION_KEY;
  });

  it('should encrypt API key before storing', async () => {
    const plainKey = 'sk-test-12345';
    prisma.apiKey.findFirst.mockResolvedValue(null);
    prisma.apiKey.updateMany.mockResolvedValue({ count: 0 });
    prisma.apiKey.create.mockResolvedValue({
      id: '1',
      name: 'Test Key',
      provider: 'anthropic',
      endpoint: null,
      key: 'encrypted-key', // Will be encrypted
      isActive: true,
      isDefault: false,
      createdAt: new Date(),
    } as ApiKey);

    await service.create({
      name: 'Test Key',
      provider: 'anthropic',
      key: plainKey,
    });

    const createCall = prisma.apiKey.create.mock.calls[0][0];
    expect(encryption.isEncrypted(createCall.data.key)).toBe(true);
    expect(createCall.data.key).not.toBe(plainKey);
  });
});
