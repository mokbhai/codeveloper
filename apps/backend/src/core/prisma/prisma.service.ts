import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'test') {
      const tables = await this.$queryRaw<Array<{ tablename: string }>>`
        SELECT name AS tablename FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'
      `;
      for (const { tablename } of tables) {
        await this.$executeRawUnsafe(`DELETE FROM "${tablename}"`);
      }
    }
  }
}
