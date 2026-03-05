// apps/backend/src/core/encryption/encryption.service.ts
import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;
  private readonly ivLength = 16;
  private readonly authTagLength = 16;

  constructor() {
    const encryptionKey = process.env.ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error('ENCRYPTION_KEY environment variable is required');
    }

    // Derive a 32-byte key from the provided secret
    this.key = crypto.createHash('sha256').update(encryptionKey).digest();
  }

  /**
   * Encrypts a plaintext string using AES-256-GCM
   * @param plaintext - The string to encrypt
   * @returns Encrypted string in format "iv:authTag:ciphertext" (hex encoded)
   */
  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  /**
   * Decrypts an encrypted string
   * @param encryptedData - The encrypted string in format "iv:authTag:ciphertext"
   * @returns The decrypted plaintext string
   */
  decrypt(encryptedData: string): string {
    const parts = encryptedData.split(':');

    if (parts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }

    const [ivHex, authTagHex, encrypted] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Checks if a string appears to be encrypted (has the expected format)
   * @param value - The string to check
   * @returns True if the string appears to be encrypted
   */
  isEncrypted(value: string): boolean {
    const parts = value.split(':');
    if (parts.length !== 3) return false;

    const [iv, authTag, ciphertext] = parts;
    const hexRegex = /^[0-9a-f]+$/i;

    return (
      hexRegex.test(iv) &&
      hexRegex.test(authTag) &&
      hexRegex.test(ciphertext) &&
      Buffer.byteLength(iv, 'hex') === this.ivLength &&
      Buffer.byteLength(authTag, 'hex') === this.authTagLength
    );
  }
}
