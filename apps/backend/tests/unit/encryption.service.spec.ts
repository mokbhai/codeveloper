// apps/backend/tests/unit/encryption.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { EncryptionService } from '../../src/core/encryption/encryption.service';

describe('EncryptionService', () => {
  let service: EncryptionService;

  beforeEach(async () => {
    process.env.ENCRYPTION_KEY = 'test-encryption-key-32-characters!';
    const module: TestingModule = await Test.createTestingModule({
      providers: [EncryptionService],
    }).compile();

    service = module.get<EncryptionService>(EncryptionService);
  });

  afterEach(() => {
    delete process.env.ENCRYPTION_KEY;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should encrypt a plaintext string', () => {
    const plaintext = 'my-secret-api-key';
    const encrypted = service.encrypt(plaintext);

    expect(encrypted).toBeDefined();
    expect(encrypted).not.toBe(plaintext);
    expect(encrypted).toContain(':'); // IV:authTag:ciphertext format
  });

  it('should decrypt an encrypted string to original plaintext', () => {
    const plaintext = 'my-secret-api-key';
    const encrypted = service.encrypt(plaintext);
    const decrypted = service.decrypt(encrypted);

    expect(decrypted).toBe(plaintext);
  });

  it('should produce different ciphertext for same plaintext', () => {
    const plaintext = 'my-secret-api-key';
    const encrypted1 = service.encrypt(plaintext);
    const encrypted2 = service.encrypt(plaintext);

    expect(encrypted1).not.toBe(encrypted2); // Different IVs
  });

  it('should throw error when ENCRYPTION_KEY is not set', () => {
    delete process.env.ENCRYPTION_KEY;

    expect(() => new EncryptionService()).toThrow('ENCRYPTION_KEY environment variable is required');
  });

  it('should throw error for invalid encrypted data', () => {
    expect(() => service.decrypt('invalid-format')).toThrow();
  });
});
