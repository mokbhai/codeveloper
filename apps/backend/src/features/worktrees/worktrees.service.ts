import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import simpleGit, { SimpleGit } from 'simple-git';
import slugify from 'slugify';

export interface WorktreeInfo {
  branch: string;
  path: string;
  commit?: string;
}

export interface GitStatus {
  branch: string;
  current: string | null;
  tracking: string | null;
  files: Array<{
    path: string;
    status: string;
  }>;
  isClean: boolean;
}

@Injectable()
export class WorktreesService {
  private readonly logger = new Logger(WorktreesService.name);
  private readonly worktreePrefix = 'codeveloper';

  /**
   * Create a new git worktree for a task
   */
  async create(projectPath: string, taskTitle: string, taskId: string): Promise<WorktreeInfo> {
    try {
      // Validate project path is a git repository
      if (!await this.isGitRepository(projectPath)) {
        throw new BadRequestException(`Path "${projectPath}" is not a valid git repository`);
      }

      const git = simpleGit(projectPath);

      // Get the default branch (main or master)
      const defaultBranch = await this.getDefaultBranch(git);

      // Generate slug for the branch name
      const slug = slugify(taskTitle, { lower: true, strict: true });
      const branchName = `${this.worktreePrefix}/${slug}`;

      // Create worktree path
      const worktreePath = this.getWorktreePath(projectPath, branchName);

      // Check if worktree already exists
      try {
        await fs.access(worktreePath);
        throw new ConflictException(`Worktree for "${taskTitle}" already exists at ${worktreePath}`);
      } catch (error) {
        if (error.code !== 'ENOENT') {
          throw error;
        }
        // ENOENT means path doesn't exist, which is what we want
      }

      // Create the worktree
      this.logger.log(`Creating worktree: ${branchName} for task ${taskId}`);

      // Use raw command for worktree operations
      await git.raw(['worktree', 'add', worktreePath, defaultBranch]);

      // Create and checkout the new branch in the worktree
      const worktreeGit = simpleGit(worktreePath);
      await worktreeGit.checkoutLocalBranch(branchName);

      this.logger.log(`Worktree created successfully: ${worktreePath}`);

      return {
        branch: branchName,
        path: worktreePath,
      };
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to create worktree: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to create worktree: ${error.message}`);
    }
  }

  /**
   * Remove a git worktree
   */
  async remove(projectPath: string, taskTitle: string): Promise<void> {
    try {
      if (!await this.isGitRepository(projectPath)) {
        throw new BadRequestException(`Path "${projectPath}" is not a valid git repository`);
      }

      const git = simpleGit(projectPath);

      // Generate the branch name
      const slug = slugify(taskTitle, { lower: true, strict: true });
      const branchName = `${this.worktreePrefix}/${slug}`;
      const worktreePath = this.getWorktreePath(projectPath, branchName);

      // Check if worktree exists
      try {
        await fs.access(worktreePath);
      } catch (error) {
        if (error.code === 'ENOENT') {
          throw new NotFoundException(`Worktree for "${taskTitle}" not found at ${worktreePath}`);
        }
        throw error;
      }

      // Remove the worktree
      this.logger.log(`Removing worktree: ${branchName}`);

      // First, remove the worktree using git worktree remove
      try {
        await git.raw(['worktree', 'remove', worktreePath]);
      } catch (error) {
        // If worktree remove fails, try prune instead
        this.logger.warn(`Worktree remove failed, trying prune: ${error.message}`);
        await git.raw(['worktree', 'prune']);

        // Then manually remove the directory
        await fs.rm(worktreePath, { recursive: true, force: true });
      }

      this.logger.log(`Worktree removed successfully: ${worktreePath}`);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to remove worktree: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to remove worktree: ${error.message}`);
    }
  }

  /**
   * List all worktrees for a project
   */
  async list(projectPath: string): Promise<WorktreeInfo[]> {
    try {
      if (!await this.isGitRepository(projectPath)) {
        throw new BadRequestException(`Path "${projectPath}" is not a valid git repository`);
      }

      const git = simpleGit(projectPath);
      const worktrees = await git.raw(['worktree', 'list']);

      // Parse the worktree output and filter for codeveloper worktrees
      const worktreeList: WorktreeInfo[] = worktrees
        .split('\n')
        .filter((line: string) => line.trim())
        .map((line: string) => {
          const match = line.match(/^([^\s]+)\s+([^\s]+)\s*(.*)?$/);
          if (match) {
            return {
              path: match[1],
              branch: match[2].replace('refs/heads/', ''),
              commit: match[3] || undefined,
            };
          }
          return null;
        })
        .filter((wt): wt is NonNullable<typeof wt> =>
          wt !== null && wt.branch.startsWith(`${this.worktreePrefix}/`)
        );

      return worktreeList;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to list worktrees: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to list worktrees: ${error.message}`);
    }
  }

  /**
   * Get the full path for a worktree
   */
  getWorktreePath(projectPath: string, branch: string): string {
    // Use the parent directory of the project and append the branch name
    const projectDir = path.dirname(projectPath);
    return path.join(projectDir, branch.replace(`${this.worktreePrefix}/`, 'codeveloper-'));
  }

  /**
   * Check if a path is a valid git repository
   */
  async isGitRepository(gitPath: string): Promise<boolean> {
    try {
      const gitDir = path.join(gitPath, '.git');

      // Check if .git exists (file or directory for worktrees)
      await fs.access(gitDir);

      // Verify it's actually a git repository
      const git = simpleGit(gitPath);
      await git.revparse(['--git-dir']);

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Merge a worktree branch back to main
   */
  async mergeToMain(projectPath: string, worktreeBranch: string, taskTitle: string): Promise<void> {
    try {
      if (!await this.isGitRepository(projectPath)) {
        throw new BadRequestException(`Path "${projectPath}" is not a valid git repository`);
      }

      const git = simpleGit(projectPath);

      // Get the default branch
      const defaultBranch = await this.getDefaultBranch(git);

      // Fetch latest changes
      this.logger.log(`Fetching latest changes for ${defaultBranch}`);
      await git.fetch();

      // Checkout main branch
      this.logger.log(`Checking out ${defaultBranch}`);
      await git.checkout(defaultBranch);

      // Pull latest changes
      this.logger.log(`Pulling latest changes for ${defaultBranch}`);
      await git.pull();

      // Merge the worktree branch
      this.logger.log(`Merging ${worktreeBranch} into ${defaultBranch}`);

      try {
        await git.merge([worktreeBranch]);
      } catch (error) {
        this.logger.error(`Merge conflict detected: ${error.message}`);
        throw new ConflictException(
          `Merge conflict when merging ${worktreeBranch} into ${defaultBranch}. ` +
          `Please resolve conflicts manually.`
        );
      }

      // Push the merge
      this.logger.log(`Pushing merged changes to remote`);
      await git.push();

      this.logger.log(`Successfully merged ${worktreeBranch} into ${defaultBranch}`);
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to merge worktree: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to merge worktree: ${error.message}`);
    }
  }

  /**
   * Get git status for a worktree
   */
  async getStatus(worktreePath: string): Promise<GitStatus> {
    try {
      if (!await this.isGitRepository(worktreePath)) {
        throw new BadRequestException(`Path "${worktreePath}" is not a valid git repository`);
      }

      const git = simpleGit(worktreePath);
      const status = await git.status();

      return {
        branch: status.current || 'HEAD',
        current: status.current,
        tracking: status.tracking || null,
        files: status.files.map((file) => ({
          path: file.path,
          status: file.index === 'D' ? 'deleted' :
                 file.working_dir === 'D' ? 'deleted' :
                 file.index === 'A' ? 'added' :
                 file.index === 'M' || file.working_dir === 'M' ? 'modified' :
                 file.index === 'R' ? 'renamed' :
                 file.index === 'C' ? 'copied' :
                 file.index === '??' ? 'untracked' :
                 file.index || file.working_dir,
        })),
        isClean: status.isClean(),
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to get worktree status: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to get worktree status: ${error.message}`);
    }
  }

  /**
   * Get the default branch name (main or master)
   */
  private async getDefaultBranch(git: SimpleGit): Promise<string> {
    try {
      // Try to get the default branch from remote
      const remoteBranches = await git.branch(['-r']);

      if (remoteBranches.all.includes('origin/main')) {
        return 'main';
      }
      if (remoteBranches.all.includes('origin/master')) {
        return 'master';
      }

      // Fallback to checking local branches
      const localBranches = await git.branchLocal();

      if (localBranches.all.includes('main')) {
        return 'main';
      }
      if (localBranches.all.includes('master')) {
        return 'master';
      }

      // Check git config for init.defaultBranch
      try {
        const initDefaultBranch = await git.raw(['config', 'init.defaultBranch']);
        if (initDefaultBranch.trim()) {
          return initDefaultBranch.trim();
        }
      } catch {
        // Ignore error and use default fallback
      }

      // Final fallback
      return 'main';
    } catch (error) {
      this.logger.warn(`Could not determine default branch, using 'main': ${error.message}`);
      return 'main';
    }
  }
}
