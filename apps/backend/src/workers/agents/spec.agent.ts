import { readFile } from 'fs/promises';
import { join } from 'path';
import { LoggerService } from '../../core/logging/logger.service';
import { BaseAgent } from './base.agent';
import { AgentConfig, AgentContext, AgentResult, PromptVars } from './types';

/**
 * Specification for the Spec Agent's JSON output
 */
export interface SpecAgentOutput {
  /** Refined task title */
  refinedTitle: string;
  /** Complexity score (1-10) */
  complexity: number;
  /** Explanation for complexity rating */
  complexityReasoning: string;
  /** Token estimation details */
  tokenEstimate: {
    input: number;
    output: number;
    total: number;
    reasoning: string;
  };
  /** List of files affected by this task */
  affectedFiles: Array<{
    path: string;
    action: 'create' | 'modify' | 'delete';
    reason: string;
  }>;
  /** Additional considerations for implementation */
  additionalConsiderations: string[];
}

/**
 * Spec Agent Configuration
 */
const SPEC_AGENT_CONFIG: AgentConfig = {
  id: 'spec_agent',
  name: 'Specification Agent',
  description: 'Analyzes task requirements and refines them into detailed specifications',
  version: '1.0.0',
  maxRetries: 3,
  timeout: 120000, // 2 minutes
};

/**
 * Spec Agent
 *
 * Responsible for:
 * - Refining task titles for clarity
 * - Assessing task complexity (1-10 scale)
 * - Estimating token requirements
 * - Identifying affected files
 */
export class SpecAgent extends BaseAgent {
  constructor(logger: LoggerService) {
    super(logger, SPEC_AGENT_CONFIG);
  }

  /**
   * Execute the spec agent analysis
   * @param context - The execution context
   * @param vars - Variables for prompt template rendering
   * @returns Promise resolving to the agent execution result
   */
  async execute(context: AgentContext, vars: PromptVars): Promise<AgentResult> {
    const startTime = Date.now();
    const executionId = context.executionId;

    this.logger.log(`Executing Spec Agent`, {
      executionId,
      taskId: context.taskId,
      projectId: context.projectId,
    });

    try {
      // Load and render the prompt template
      const promptTemplate = await this.loadPrompt('spec-agent');
      const renderedPrompt = this.renderPrompt(promptTemplate, vars);

      this.logger.debug(`Prompt rendered for execution ${executionId}`, {
        promptLength: renderedPrompt.length,
      });

      // Call Anthropic API via Agent SDK
      const specOutput = await this.callAnthropicAgent(renderedPrompt);

      // Validate the output structure
      this.validateOutput(specOutput);

      this.logger.log(`Spec Agent completed successfully`, {
        executionId,
        refinedTitle: specOutput.refinedTitle,
        complexity: specOutput.complexity,
        affectedFileCount: specOutput.affectedFiles.length,
      });

      return this.createSuccessResult(
        JSON.stringify(specOutput),
        { spec: specOutput },
        startTime
      );
    } catch (error) {
      this.logger.error(
        `Spec Agent execution failed: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined
      );

      return this.createErrorResult(error as Error, startTime);
    }
  }

  /**
   * Calls the Anthropic Agent SDK to process the spec analysis
   * TODO: Replace with actual Anthropic Agent SDK implementation
   *
   * @param prompt - The rendered prompt to send to the agent
   * @returns Promise resolving to the parsed spec output
   */
  private async callAnthropicAgent(prompt: string): Promise<SpecAgentOutput> {
    this.logger.debug('Calling Anthropic Agent SDK (placeholder)');

    // TODO: Implement actual Agent SDK call
    // This is a placeholder that simulates the SDK call
    // In production, this would use the Anthropic Agent SDK like:
    //
    // import { AnthropicAgent } from '@anthropic-ai/sdk';
    //
    // const agent = new AnthropicAgent({
    //   apiKey: this.configService.get('ANTHROPIC_API_KEY'),
    //   model: 'claude-opus-4-6',
    // });
    //
    // const response = await agent.run({
    //   prompt,
    //   responseFormat: 'json',
    // });

    // Placeholder response for testing
    return this.getPlaceholderResponse();
  }

  /**
   * Validates the Spec Agent output structure
   * @param output - The output to validate
   * @throws Error if validation fails
   */
  private validateOutput(output: SpecAgentOutput): void {
    if (!output.refinedTitle || typeof output.refinedTitle !== 'string') {
      throw new Error('Invalid output: refinedTitle is required and must be a string');
    }

    if (typeof output.complexity !== 'number' || output.complexity < 1 || output.complexity > 10) {
      throw new Error('Invalid output: complexity must be a number between 1 and 10');
    }

    if (!output.tokenEstimate || typeof output.tokenEstimate.total !== 'number') {
      throw new Error('Invalid output: tokenEstimate.total is required and must be a number');
    }

    if (!Array.isArray(output.affectedFiles)) {
      throw new Error('Invalid output: affectedFiles must be an array');
    }
  }

  /**
   * Gets a placeholder response for testing purposes
   * TODO: Remove this when implementing actual Agent SDK call
   *
   * @returns A placeholder SpecAgentOutput
   */
  private getPlaceholderResponse(): SpecAgentOutput {
    return {
      refinedTitle: 'Refined task title (placeholder)',
      complexity: 5,
      complexityReasoning: 'Moderate complexity - placeholder',
      tokenEstimate: {
        input: 2000,
        output: 1500,
        total: 3500,
        reasoning: 'Placeholder token estimate',
      },
      affectedFiles: [],
      additionalConsiderations: [],
    };
  }

  /**
   * Override loadPrompt to load prompt templates from the file system
   * @param templateName - Name of the prompt template to load (without .md extension)
   * @returns The prompt template string
   */
  protected async loadPrompt(templateName: string): Promise<string> {
    const startTime = Date.now();

    try {
      const templatePath = join(process.cwd(), 'prompts', `${templateName}.md`);
      const template = await readFile(templatePath, 'utf-8');

      const loadTime = Date.now() - startTime;
      this.logger.debug(`Prompt loaded in ${loadTime}ms`, { templateName });

      return template;
    } catch (error) {
      this.logger.error(
        `Failed to load prompt template: ${templateName}. Error: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : String(error)
      );
      throw new Error(
        `Failed to load prompt template: ${templateName}. ` +
          `Error: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Gets a prompt template by name (asynchronous)
   * Loads templates from the prompts directory
   * @param templateName - Name of the template
   * @returns The template string
   */
  protected async getPromptTemplate(templateName: string): Promise<string> {
    const promptsDir = join(process.cwd(), 'prompts');
    const templatePath = join(promptsDir, templateName);

    try {
      const template = await readFile(templatePath, 'utf-8');
      return template;
    } catch (error) {
      this.logger.error(
        `Failed to read prompt template: ${templateName}`,
        error instanceof Error ? error.stack : String(error)
      );
      throw new Error(`Prompt template not found: ${templateName}`);
    }
  }
}
