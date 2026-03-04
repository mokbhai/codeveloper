import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('Database disconnected successfully');
    } catch (error) {
      this.logger.error('Error during database disconnect', error);
      throw error;
    }
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'test') {
      try {
        const tables = await this.$queryRaw<Array<{ tablename: string }>>`
          SELECT name AS tablename FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'
        `;

        await this.$transaction(async () => {
          for (const { tablename } of tables) {
            await this.$executeRawUnsafe(`DELETE FROM "${tablename}"`);
          }
        });

        this.logger.debug(`Cleaned ${tables.length} tables`);
      } catch (error) {
        this.logger.error('Failed to clean database', error);
        throw error;
      }
    }
  }
}
