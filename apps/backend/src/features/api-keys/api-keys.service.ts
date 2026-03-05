import { Injectable, NotFoundException, Logger, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { EncryptionService } from '../../core/encryption/encryption.service';
import { CreateApiKeyDto, UpdateApiKeyDto } from './api-keys.dto';
import { ApiKey } from '@prisma/client';

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger(ApiKeysService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async create(createApiKeyDto: CreateApiKeyDto): Promise<ApiKey> {
    try {
      // If this is being set as default, unset any existing default for the provider
      if (createApiKeyDto.isDefault) {
        await this.unsetDefaultForProvider(createApiKeyDto.provider);
      }

      // Encrypt the API key before storing
      const encryptedKey = this.encryption.encrypt(createApiKeyDto.key);

      const apiKey = await this.prisma.apiKey.create({
        data: {
          name: createApiKeyDto.name,
          provider: createApiKeyDto.provider,
          endpoint: createApiKeyDto.endpoint,
          key: encryptedKey,
          isDefault: createApiKeyDto.isDefault ?? false,
        },
      });

      this.logger.log(`API key created with ID: ${apiKey.id}`);
      return this.maskKeyInResponse(apiKey);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to create API key: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(): Promise<ApiKey[]> {
    try {
      const keys = await this.prisma.apiKey.findMany({
        orderBy: { createdAt: 'desc' },
      });
      // Mask keys in list responses
      return keys.map((key) => this.maskKeyInResponse(key));
    } catch (error) {
      this.logger.error(`Failed to fetch API keys: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<ApiKey> {
    try {
      const apiKey = await this.prisma.apiKey.findUnique({
        where: { id },
      });

      if (!apiKey) {
        throw new NotFoundException(`API key with ID "${id}" not found`);
      }

      return this.maskKeyInResponse(apiKey);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch API key: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Gets the decrypted API key for actual use (internal method)
   * @param id - The API key ID
   * @returns The decrypted API key value
   */
  async getDecryptedKey(id: string): Promise<string> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { id },
    });

    if (!apiKey) {
      throw new NotFoundException(`API key with ID "${id}" not found`);
    }

    if (!apiKey.isActive) {
      throw new ConflictException(`API key with ID "${id}" is not active`);
    }

    return this.encryption.decrypt(apiKey.key);
  }

  async getDefault(provider: string): Promise<ApiKey & { decryptedKey: string }> {
    try {
      const apiKey = await this.prisma.apiKey.findFirst({
        where: {
          provider,
          isDefault: true,
          isActive: true,
        },
      });

      if (!apiKey) {
        throw new NotFoundException(`No default API key found for provider "${provider}"`);
      }

      // Return with decrypted key for internal use
      return {
        ...this.maskKeyInResponse(apiKey),
        decryptedKey: this.encryption.decrypt(apiKey.key),
      } as ApiKey & { decryptedKey: string };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch default API key: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateApiKeyDto: UpdateApiKeyDto): Promise<ApiKey> {
    try {
      // Check if API key exists
      await this.findOne(id);

      // Get the current API key to check provider
      const currentKey = await this.prisma.apiKey.findUnique({
        where: { id },
      });

      // If this is being set as default, unset any existing default for the provider
      if (updateApiKeyDto.isDefault === true) {
        await this.unsetDefaultForProvider(updateApiKeyDto.provider ?? currentKey?.provider ?? '');
      }

      // Encrypt the new key if provided
      const updateData = { ...updateApiKeyDto };
      if (updateApiKeyDto.key) {
        updateData.key = this.encryption.encrypt(updateApiKeyDto.key);
      }

      const apiKey = await this.prisma.apiKey.update({
        where: { id },
        data: updateData,
      });

      this.logger.log(`API key updated: ${id}`);
      return this.maskKeyInResponse(apiKey);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to update API key: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<ApiKey> {
    try {
      // Check if API key exists
      await this.findOne(id);

      const apiKey = await this.prisma.apiKey.delete({
        where: { id },
      });

      this.logger.log(`API key deleted: ${id}`);
      return this.maskKeyInResponse(apiKey);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete API key: ${error.message}`, error.stack);
      throw error;
    }
  }

  async setDefault(id: string): Promise<ApiKey> {
    try {
      // Check if API key exists
      const apiKey = await this.findOne(id);

      // Unset any existing default for the provider
      const fullKey = await this.prisma.apiKey.findUnique({ where: { id } });
      await this.unsetDefaultForProvider(fullKey!.provider);

      // Set this as default
      const updatedKey = await this.prisma.apiKey.update({
        where: { id },
        data: { isDefault: true },
      });

      this.logger.log(`API key set as default: ${id}`);
      return this.maskKeyInResponse(updatedKey);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to set API key as default: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async unsetDefaultForProvider(provider: string): Promise<void> {
    await this.prisma.apiKey.updateMany({
      where: {
        provider,
        isDefault: true,
      },
      data: {
        isDefault: false,
      },
    });
  }

  /**
   * Masks the API key in responses for security
   * Shows only last 4 characters
   */
  private maskKeyInResponse(apiKey: ApiKey): ApiKey {
    const keyLength = apiKey.key.length;
    const maskedKey = keyLength > 8
      ? '*'.repeat(keyLength - 4) + apiKey.key.slice(-4)
      : '****';

    return {
      ...apiKey,
      key: maskedKey,
    };
  }
}
