import { Module } from '@nestjs/common';
import { WorktreesService } from './worktrees.service';
import { WorktreesController } from './worktrees.controller';

@Module({
  controllers: [WorktreesController],
  providers: [WorktreesService],
  exports: [WorktreesService],
})
export class WorktreesModule {}
