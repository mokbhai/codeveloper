import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

export * from './enums';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
