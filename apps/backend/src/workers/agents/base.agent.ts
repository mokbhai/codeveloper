import { LoggerService } from '../../core/logging/logger.service';
import { AgentConfig, AgentContext, AgentResult, PromptVars } from './types';

/**
 * Abstract base class for all agents
 * Provides common functionality for prompt loading, rendering, and execution
 */
export abstract class BaseAgent {
  protected readonly logger: LoggerService;
  protected readonly config: AgentConfig;

  constructor(logger: LoggerService, config: AgentConfig) {
    this.logger = logger;
    this.config = config;
    this.logger.setContext({ agent: config.id });
  }

  /**
   * Main execution method that all agents must implement
   * @param context - The execution context containing task details
   * @param vars - Variables for prompt template rendering
   * @returns Promise resolving to the agent execution result
   */
  abstract execute(context: AgentContext, vars: PromptVars): Promise<AgentResult>;

  /**
   * Loads a prompt template by name
   * Subclasses can override this to load from files or other sources
   * @param templateName - Name of the prompt template to load
   * @returns The prompt template string
   */
  protected async loadPrompt(templateName: string): Promise<string> {
    const startTime = Date.now();

    try {
      // Default implementation - subclasses can override to load from files
      this.logger.debug(`Loading prompt template: ${templateName}`);

      // This is a placeholder - actual implementation would load from files
      // Subclasses should override this method
      const template = this.getPromptTemplate(templateName);

      const loadTime = Date.now() - startTime;
      this.logger.debug(`Prompt loaded in ${loadTime}ms`, { templateName });

      return template;
    } catch (error) {
      this.logger.error(`Failed to load prompt template: ${templateName}`, error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  /**
   * Renders a prompt template with the provided variables
   * Replaces {{variable}} placeholders with actual values
   * @param template - The prompt template string
   * @param vars - Variables to substitute into the template
   * @returns The rendered prompt string
   */
  protected renderPrompt(template: string, vars: PromptVars): string {
    let rendered = template;

    for (const [key, value] of Object.entries(vars)) {
      if (value !== undefined) {
        const placeholder = `{{${key}}}`;
        const regex = new RegExp(placeholder, 'g');
        rendered = rendered.replace(regex, this.formatValue(value));
      }
    }

    return rendered;
  }

  /**
   * Formats a value for safe insertion into prompts
   * Handles special characters and formatting
   * @param value - The value to format
   * @returns The formatted string
   */
  protected formatValue(value: string): string {
    // Escape special characters that might break prompt formatting
    return value
      .replace(/\\/g, '\\\\')  // Escape backslashes
      .replace(/"/g, '\\"')     // Escape quotes
      .replace(/\n/g, '\\n')    // Escape newlines
      .replace(/\r/g, '\\r')    // Escape carriage returns
      .replace(/\t/g, '\\t');   // Escape tabs
  }

  /**
   * Creates a successful agent result
   * @param output - The main output content
   * @param data - Optional additional data
   * @param startTime - Timestamp when execution started
   * @returns A successful AgentResult
   */
  protected createSuccessResult(
    output: string,
    data?: Record<string, unknown>,
    startTime?: number
  ): AgentResult {
    return {
      success: true,
      output,
      data,
      executionTime: startTime ? Date.now() - startTime : 0,
      completedAt: new Date(),
    };
  }

  /**
   * Creates a failed agent result
   * @param error - The error message
   * @param startTime - Timestamp when execution started
   * @returns A failed AgentResult
   */
  protected createErrorResult(
    error: Error,
    startTime?: number
  ): AgentResult {
    return {
      success: false,
      output: '',
      error: error.message,
      stackTrace: error.stack,
      executionTime: startTime ? Date.now() - startTime : 0,
      completedAt: new Date(),
    };
  }

  /**
   * Gets a prompt template by name
   * Subclasses should override this to provide actual templates
   * @param templateName - Name of the template
   * @returns The template string
   */
  protected abstract getPromptTemplate(templateName: string): string;
}
