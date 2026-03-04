import {
  Card,
  Badge,
  Group,
  Stack,
  Text,
  ActionIcon,
  Tooltip,
  Box,
  Flex,
} from '@mantine/core';
import { IconTrash, IconEdit, IconPlayerPlay, IconRefresh } from '@tabler/icons-react';
import type { Task, TaskStage, AgentStatus } from '@codeveloper/types';

interface TaskCardProps {
  task: Task;
  onDelete?: (taskId: string) => void;
  onEdit?: (task: Task) => void;
  onStart?: (taskId: string) => void;
  onRetry?: (taskId: string) => void;
}

const stageColors: Record<TaskStage, string> = {
  CREATING: 'blue',
  BACKLOG: 'gray',
  PLANNING: 'cyan',
  CODING: 'indigo',
  REVIEW: 'violet',
  HUMAN: 'orange',
  COMPLETED: 'green',
  ARCHIVED: 'dark',
};

const stageLabels: Record<TaskStage, string> = {
  CREATING: 'Creating',
  BACKLOG: 'Backlog',
  PLANNING: 'Planning',
  CODING: 'Coding',
  REVIEW: 'Review',
  HUMAN: 'Human',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
};

const agentStatusColors: Record<AgentStatus, string> = {
  IDLE: 'gray',
  QUEUED: 'blue',
  RUNNING: 'green',
  COMPLETED: 'teal',
  FAILED: 'red',
  PAUSED: 'yellow',
};

const agentStatusLabels: Record<AgentStatus, string> = {
  IDLE: 'Idle',
  QUEUED: 'Queued',
  RUNNING: 'Running',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  PAUSED: 'Paused',
};

export function TaskCard({ task, onDelete, onEdit, onStart, onRetry }: TaskCardProps) {
  const canStart = task.stage === 'BACKLOG' || task.stage === 'PLANNING';
  const canRetry = task.agentStatus === 'FAILED';
  const hasError = !!task.lastError;

  return (
    <Card
      padding="sm"
      radius="md"
      style={{
        background: 'var(--bg-elevated)',
        border: hasError ? '1px solid var(--accent-red)' : '1px solid var(--border-default)',
        cursor: 'grab',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = 'var(--border-strong)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = hasError ? 'var(--accent-red)' : 'var(--border-default)';
      }}
    >
      <Stack gap="xs">
        {/* Header */}
        <Flex justify="space-between" align="flex-start" gap="xs">
          <Text
            size="sm"
            fw={600}
            c="var(--text-primary)"
            lineClamp={2}
            style={{ flex: 1 }}
          >
            {task.title}
          </Text>
          <Flex gap={4}>
            {canStart && onStart && (
              <Tooltip label="Start" position="top">
                <ActionIcon
                  size={22}
                  variant="subtle"
                  color="green"
                  onClick={(e) => { e.stopPropagation(); onStart(task.id); }}
                  styles={{ root: { '&:hover': { background: 'var(--bg-hover)' } } }}
                >
                  <IconPlayerPlay size={12} />
                </ActionIcon>
              </Tooltip>
            )}
            {canRetry && onRetry && (
              <Tooltip label="Retry" position="top">
                <ActionIcon
                  size={22}
                  variant="subtle"
                  color="orange"
                  onClick={(e) => { e.stopPropagation(); onRetry(task.id); }}
                  styles={{ root: { '&:hover': { background: 'var(--bg-hover)' } } }}
                >
                  <IconRefresh size={12} />
                </ActionIcon>
              </Tooltip>
            )}
            {onEdit && (
              <Tooltip label="Edit" position="top">
                <ActionIcon
                  size={22}
                  variant="subtle"
                  color="blue"
                  onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                  styles={{ root: { '&:hover': { background: 'var(--bg-hover)' } } }}
                >
                  <IconEdit size={12} />
                </ActionIcon>
              </Tooltip>
            )}
            {onDelete && (
              <Tooltip label="Delete" position="top">
                <ActionIcon
                  size={22}
                  variant="subtle"
                  color="red"
                  onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                  styles={{ root: { '&:hover': { background: 'var(--bg-hover)' } } }}
                >
                  <IconTrash size={12} />
                </ActionIcon>
              </Tooltip>
            )}
          </Flex>
        </Flex>

        {/* Description */}
        {task.description && (
          <Text size="xs" c="var(--text-secondary)" lineClamp={2}>
            {task.description}
          </Text>
        )}

        {/* Badges */}
        <Flex gap="xs" wrap="wrap">
          <Badge
            color={stageColors[task.stage]}
            variant="light"
            size="xs"
            styles={{
              root: { fontWeight: 500 },
            }}
          >
            {stageLabels[task.stage]}
          </Badge>
          <Badge
            color={agentStatusColors[task.agentStatus]}
            variant="light"
            size="xs"
            styles={{
              root: { fontWeight: 500 },
            }}
          >
            {agentStatusLabels[task.agentStatus]}
          </Badge>
          {task.priority > 0 && (
            <Badge
              variant="outline"
              size="xs"
              styles={{
                root: { borderColor: 'var(--border-strong)', color: 'var(--text-tertiary)' },
              }}
            >
              P{task.priority}
            </Badge>
          )}
        </Flex>

        {/* Error */}
        {hasError && (
          <Text size="xs" c="var(--accent-red)" lineClamp={2} fw={500}>
            {task.lastError}
          </Text>
        )}

        {/* Footer */}
        <Flex justify="space-between" align="center">
          <Text size="xs" c="var(--text-tertiary)">
            {new Date(task.updatedAt).toLocaleDateString()}
          </Text>
          {task.branch && (
            <Badge
              variant="outline"
              size="xs"
              styles={{
                root: {
                  borderColor: 'var(--accent-purple)',
                  color: 'var(--accent-purple)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '10px',
                },
              }}
            >
              {task.branch}
            </Badge>
          )}
        </Flex>
      </Stack>
    </Card>
  );
}
