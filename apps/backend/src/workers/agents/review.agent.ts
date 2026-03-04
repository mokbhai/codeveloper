import { promises as fs } from 'fs';
import * as path from 'path';
import { BaseAgent } from './base.agent';
import { AgentConfig, AgentContext, PromptVars, AgentResult } from './types';
import { LoggerService } from '../../core/logging/logger.service';

/**
 * Configuration for the Review Agent
 */
export const REVIEW_AGENT_CONFIG: AgentConfig = {
  id: 'review-agent',
  name: 'Review Agent',
  description: 'Reviews code changes and provides feedback',
  version: '1.0.0',
  maxRetries: 2,
  timeout: 180000, // 3 minutes
};

/**
 * Review Agent - Reviews code changes
 * Analyzes implementations for quality, correctness, and best practices
 */
export class ReviewAgent extends BaseAgent {
  private readonly promptsDir: string;

  constructor(logger: LoggerService) {
    super(logger, REVIEW_AGENT_CONFIG);
    // Set prompts directory to backend/prompts
    this.promptsDir = path.join(process.cwd(), 'prompts');
  }

  /**
   * Execute the review agent
   * @param context - Agent execution context
   * @param vars - Variables for prompt rendering
   * @returns Agent execution result
   */
  async execute(context: AgentContext, vars: PromptVars): Promise<AgentResult> {
    const startTime = Date.now();
    this.logger.log('Executing Review Agent', {
      executionId: context.executionId,
      taskId: context.taskId,
      projectId: context.projectId,
    });

    try {
      // Load and render the prompt template
      const promptTemplate = await this.loadPrompt('review-agent.md');
      const renderedPrompt = this.renderPrompt(promptTemplate, vars);

      this.logger.debug('Prompt rendered successfully', {
        executionId: context.executionId,
      });

      // In a real implementation, this would call an LLM API
      // For now, return a success result with the rendered prompt
      // The actual LLM call would be made by the processor

      const result = this.createSuccessResult(
        renderedPrompt,
        {
          projectId: context.projectId,
          taskId: context.taskId,
          executionId: context.executionId,
          reviewResult: {
            approved: false,
            issues: [],
            suggestions: [],
          },
        },
        startTime
      );

      this.logger.log('Review Agent executed successfully', {
        executionId: context.executionId,
        executionTime: result.executionTime,
      });

      return result;
    } catch (error) {
      this.logger.error('Review Agent execution failed', error instanceof Error ? error.stack : String(error), {
        executionId: context.executionId,
      });
      return this.createErrorResult(error as Error, startTime);
    }
  }

  /**
   * Load changed files for review
   * @param worktreePath - Path to the worktree with changes
   * @returns Array of changed files with their contents
   */
  async loadChangedFiles(worktreePath: string): Promise<
    Array<{
      path: string;
      status: 'added' | 'modified' | 'deleted';
      content?: string;
    }>
  > {
    const changedFiles: Array<{
      path: string;
      status: 'added' | 'modified' | 'deleted';
      content?: string;
    }> = [];

    this.logger.debug('Loading changed files from worktree', {
      worktreePath,
    });

    try {
      // In a real implementation, this would use git to get changed files
      // For now, this is a placeholder that would need to be integrated
      // with a git service or worktree service

      this.logger.debug('Changed files loaded', {
        count: changedFiles.length,
      });

      return changedFiles;
    } catch (error) {
      this.logger.error('Failed to load changed files', error instanceof Error ? error.stack : String(error));
      return changedFiles;
    }
  }

  /**
   * Load a specific file's content
   * @param filePath - Full path to the file
   * @returns The file content
   */
  async loadFileContent(filePath: string): Promise<string | null> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      this.logger.debug(`Loaded file content: ${filePath}`);
      return content;
    } catch (error) {
      this.logger.warn(`Failed to load file content: ${filePath}`, {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Get the prompt template for the review agent
   * @param templateName - Name of the template
   * @returns The template string
   */
  protected async getPromptTemplate(templateName: string): Promise<string> {
    const templatePath = path.join(this.promptsDir, templateName);

    try {
      const template = await fs.readFile(templatePath, 'utf-8');
      return template;
    } catch (error) {
      this.logger.error(`Failed to read prompt template: ${templateName}`, error instanceof Error ? error.stack : String(error));
      throw new Error(`Prompt template not found: ${templateName}`);
    }
  }

  /**
   * Parse review result from LLM output
   * Extracts structured review information
   * @param output - Raw output from the LLM
   * @returns Parsed review result
   */
  parseReviewResult(output: string): {
    approved: boolean;
    issues: Array<{
      severity: 'critical' | 'major' | 'minor';
      title: string;
      description: string;
      file?: string;
      line?: number;
      suggestedFix?: string;
    }>;
    suggestions: string[];
    summary: string;
  } {
    // This would parse the LLM output to extract structured review data
    // For now, return a default structure
    return {
      approved: false,
      issues: [],
      suggestions: [],
      summary: output,
    };
  }
}
