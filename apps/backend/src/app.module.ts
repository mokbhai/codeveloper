import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { LoggerModule } from './core/logging/logger.module';
import { ProjectsModule } from './features/projects/projects.module';
import { ApiKeysModule } from './features/api-keys/api-keys.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    LoggerModule,
    ProjectsModule,
    ApiKeysModule,
  ],
})
export class AppModule {}
