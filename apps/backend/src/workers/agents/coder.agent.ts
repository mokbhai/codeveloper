import { promises as fs } from 'fs';
import * as path from 'path';
import { BaseAgent } from './base.agent';
import { AgentConfig, AgentContext, PromptVars, AgentResult } from './types';
import { LoggerService } from '../../core/logging/logger.service';

/**
 * Configuration for the Coder Agent
 */
export const CODER_AGENT_CONFIG: AgentConfig = {
  id: 'coder-agent',
  name: 'Coder Agent',
  description: 'Implements code changes for tasks based on plans',
  version: '1.0.0',
  maxRetries: 3,
  timeout: 300000, // 5 minutes
};

/**
 * Coder Agent - Implements code changes
 * Executes implementation plans by writing/modifying code
 */
export class CoderAgent extends BaseAgent {
  private readonly promptsDir: string;

  constructor(logger: LoggerService) {
    super(logger, CODER_AGENT_CONFIG);
    // Set prompts directory to backend/prompts
    this.promptsDir = path.join(process.cwd(), 'prompts');
  }

  /**
   * Execute the coder agent
   * @param context - Agent execution context
   * @param vars - Variables for prompt rendering
   * @returns Agent execution result
   */
  async execute(context: AgentContext, vars: PromptVars): Promise<AgentResult> {
    const startTime = Date.now();
    this.logger.log('Executing Coder Agent', {
      executionId: context.executionId,
      taskId: context.taskId,
      projectId: context.projectId,
    });

    try {
      // Load and render the prompt template
      const promptTemplate = await this.loadPrompt('coder-agent.md');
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
        },
        startTime
      );

      this.logger.log('Coder Agent executed successfully', {
        executionId: context.executionId,
        executionTime: result.executionTime,
      });

      return result;
    } catch (error) {
      this.logger.error('Coder Agent execution failed', error instanceof Error ? error.stack : String(error), {
        executionId: context.executionId,
      });
      return this.createErrorResult(error as Error, startTime);
    }
  }

  /**
   * Load relevant files for the task context
   * @param projectPath - Path to the project directory
   * @param filePatterns - Array of glob patterns to match files
   * @returns Map of file paths to their contents
   */
  async loadRelevantFiles(
    projectPath: string,
    filePatterns: string[]
  ): Promise<Map<string, string>> {
    const filesMap = new Map<string, string>();

    this.logger.debug('Loading relevant files', {
      projectPath,
      patterns: filePatterns,
    });

    try {
      // For each pattern, find matching files
      for (const pattern of filePatterns) {
        const fullPath = path.join(projectPath, pattern);

        try {
          // Check if it's a file (not a pattern)
          const stats = await fs.stat(fullPath);
          if (stats.isFile()) {
            const content = await fs.readFile(fullPath, 'utf-8');
            filesMap.set(fullPath, content);
            this.logger.debug(`Loaded file: ${fullPath}`);
          }
        } catch {
          // If stat fails, it might be a pattern or directory
          // For patterns, we'd use glob (not implemented for simplicity)
          this.logger.debug(`Could not load file matching pattern: ${pattern}`);
        }
      }

      this.logger.log(`Loaded ${filesMap.size} relevant files`);
      return filesMap;
    } catch (error) {
      this.logger.error('Failed to load relevant files', error instanceof Error ? error.stack : String(error));
      return filesMap;
    }
  }

  /**
   * Get the prompt template for the coder agent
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
}
