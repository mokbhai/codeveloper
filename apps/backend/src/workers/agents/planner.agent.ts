import { readFile } from 'fs/promises';
import { join } from 'path';
import { LoggerService } from '../../core/logging/logger.service';
import { BaseAgent } from './base.agent';
import { AgentConfig, AgentContext, AgentResult, PromptVars } from './types';

/**
 * Subtask Plan Interface
 * Represents a single subtask in the execution plan
 */
export interface SubtaskPlan {
  /** Brief title for the subtask */
  title: string;
  /** Detailed description of what needs to be done */
  description: string;
  /** Imperative form describing the action */
  subject: string;
  /** Present continuous form for UI display */
  activeForm: string;
  /** Array of subtask indices that must complete first */
  blockedBy: number[];
  /** Relevant files, patterns, or context */
  codeContext?: string;
  /** Priority from 0-100 */
  priority?: number;
}

/**
 * Planner Agent Configuration
 */
const PLANNER_AGENT_CONFIG: AgentConfig = {
  id: 'planner-agent',
  name: 'Planner Agent',
  description: 'Breaks down tasks into actionable subtasks with dependencies',
  version: '1.0.0',
  maxRetries: 3,
  timeout: 120000, // 2 minutes
};

/**
 * Planner Agent
 * Responsible for analyzing task specifications and creating detailed execution plans
 * with subtasks and their dependencies.
 */
export class PlannerAgent extends BaseAgent {
  constructor(logger: LoggerService) {
    super(logger, PLANNER_AGENT_CONFIG);
  }

  /**
   * Main execution method for the Planner Agent
   * @param context - The execution context containing task details
   * @param vars - Variables for prompt template rendering
   * @returns Promise resolving to the agent execution result
   */
  async execute(context: AgentContext, vars: PromptVars): Promise<AgentResult> {
    const startTime = Date.now();

    try {
      this.logger.log('Planning Agent execution started', {
        executionId: context.executionId,
        taskId: context.taskId,
        projectId: context.projectId,
      });

      // Load the prompt template
      const template = await this.loadPrompt('planner-agent.md');

      // Render the prompt with provided variables
      const renderedPrompt = this.renderPrompt(template, {
        ...vars,
        projectName: vars.projectName || 'Unknown Project',
        projectDescription: vars.projectDescription || 'No description provided',
        taskTitle: vars.taskTitle || 'Unknown Task',
        taskDescription: vars.taskDescription || 'No description provided',
        specification: vars.specification || vars.taskDescription || '',
      });

      this.logger.debug('Prompt rendered successfully', {
        executionId: context.executionId,
        promptLength: renderedPrompt.length,
      });

      // In a real implementation, this would call an LLM API
      // For now, we'll create a placeholder response
      // The actual LLM integration will be done separately
      const llmResponse = await this.callLlm(renderedPrompt, context);

      // Parse the LLM response to extract subtasks
      const subtasks = this.parseSubtasks(llmResponse);

      this.logger.log('Planning Agent execution completed', {
        executionId: context.executionId,
        subtaskCount: subtasks.length,
        executionTime: Date.now() - startTime,
      });

      return this.createSuccessResult(
        llmResponse,
        {
          subtasks,
          subtaskCount: subtasks.length,
        },
        startTime
      );
    } catch (error) {
      this.logger.error('Planning Agent execution failed', error instanceof Error ? error.stack : String(error), {
        executionId: context.executionId,
        taskId: context.taskId,
      });

      return this.createErrorResult(
        error instanceof Error ? error : new Error(String(error)),
        startTime
      );
    }
  }

  /**
   * Calls the LLM API with the rendered prompt
   * This is a placeholder implementation that will be replaced with actual LLM integration
   * @param prompt - The rendered prompt to send to the LLM
   * @param context - The execution context
   * @returns Promise resolving to the LLM response
   */
  private async callLlm(prompt: string, context: AgentContext): Promise<string> {
    this.logger.debug('Calling LLM API', {
      executionId: context.executionId,
      promptLength: prompt.length,
    });

    // TODO: Implement actual LLM API call
    // This will integrate with the LLM service that will be built in a future task
    // For now, return a placeholder response

    const placeholderResponse = JSON.stringify([
      {
        title: 'Analyze requirements',
        description: 'Review and understand the task requirements and specifications',
        subject: 'Analyze requirements',
        activeForm: 'Analyzing requirements',
        blockedBy: [],
        priority: 100,
      },
      {
        title: 'Design solution',
        description: 'Design the technical solution and implementation approach',
        subject: 'Design solution',
        activeForm: 'Designing solution',
        blockedBy: [0],
        priority: 90,
      },
      {
        title: 'Implement solution',
        description: 'Implement the designed solution with code changes',
        subject: 'Implement solution',
        activeForm: 'Implementing solution',
        blockedBy: [1],
        priority: 80,
      },
      {
        title: 'Test implementation',
        description: 'Test the implementation to ensure it meets requirements',
        subject: 'Test implementation',
        activeForm: 'Testing implementation',
        blockedBy: [2],
        priority: 70,
      },
    ], null, 2);

    this.logger.warn('Using placeholder LLM response - actual LLM integration pending', {
      executionId: context.executionId,
    });

    return placeholderResponse;
  }

  /**
   * Parses the LLM response to extract subtasks
   * @param response - The LLM response string
   * @returns Array of parsed subtask plans
   */
  private parseSubtasks(response: string): SubtaskPlan[] {
    try {
      // Try to parse as JSON
      const parsed = JSON.parse(response);

      // Validate that it's an array
      if (!Array.isArray(parsed)) {
        throw new Error('Response is not an array');
      }

      // Validate each subtask
      const subtasks: SubtaskPlan[] = [];

      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];

        // Validate required fields
        if (!item.title || typeof item.title !== 'string') {
          throw new Error(`Subtask ${i} missing valid title`);
        }
        if (!item.description || typeof item.description !== 'string') {
          throw new Error(`Subtask ${i} missing valid description`);
        }
        if (!item.subject || typeof item.subject !== 'string') {
          throw new Error(`Subtask ${i} missing valid subject`);
        }
        if (!item.activeForm || typeof item.activeForm !== 'string') {
          throw new Error(`Subtask ${i} missing valid activeForm`);
        }
        if (!Array.isArray(item.blockedBy)) {
          throw new Error(`Subtask ${i} missing valid blockedBy array`);
        }

        // Validate blockedBy indices
        for (const dep of item.blockedBy) {
          if (typeof dep !== 'number' || dep < 0 || dep >= i) {
            throw new Error(`Subtask ${i} has invalid blockedBy index: ${dep}`);
          }
        }

        subtasks.push({
          title: item.title,
          description: item.description,
          subject: item.subject,
          activeForm: item.activeForm,
          blockedBy: item.blockedBy,
          codeContext: item.codeContext || undefined,
          priority: typeof item.priority === 'number' ? item.priority : 0,
        });
      }

      this.logger.debug(`Parsed ${subtasks.length} subtasks from LLM response`);

      return subtasks;
    } catch (error) {
      this.logger.error('Failed to parse LLM response', error instanceof Error ? error.stack : String(error));
      throw new Error(`Failed to parse subtasks: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Gets the prompt template by name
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
