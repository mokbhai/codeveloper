import {
  Card,
  Badge,
  Group,
  Stack,
  Text,
  Title,
  ActionIcon,
  Tooltip,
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
      shadow="sm"
      padding="sm"
      radius="md"
      withBorder
      style={{
        cursor: 'pointer',
        transition: 'all 0.2s',
        borderColor: hasError ? 'var(--mantine-color-red-5)' : undefined,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--mantine-shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--mantine-shadow-sm)';
      }}
    >
      <Stack gap="xs">
        {/* Header with title and actions */}
        <Group justify="space-between" wrap="nowrap">
          <Title order={6} lineClamp={1} style={{ flex: 1 }}>
            {task.title}
          </Title>
          <Group gap={4}>
            {canStart && onStart && (
              <Tooltip label="Start Task">
                <ActionIcon
                  size="sm"
                  color="green"
                  variant="light"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStart(task.id);
                  }}
                >
                  <IconPlayerPlay size={14} />
                </ActionIcon>
              </Tooltip>
            )}
            {canRetry && onRetry && (
              <Tooltip label="Retry Task">
                <ActionIcon
                  size="sm"
                  color="orange"
                  variant="light"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetry(task.id);
                  }}
                >
                  <IconRefresh size={14} />
                </ActionIcon>
              </Tooltip>
            )}
            {onEdit && (
              <Tooltip label="Edit Task">
                <ActionIcon
                  size="sm"
                  color="blue"
                  variant="light"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(task);
                  }}
                >
                  <IconEdit size={14} />
                </ActionIcon>
              </Tooltip>
            )}
            {onDelete && (
              <Tooltip label="Delete Task">
                <ActionIcon
                  size="sm"
                  color="red"
                  variant="light"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(task.id);
                  }}
                >
                  <IconTrash size={14} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Group>

        {/* Description */}
        {task.description && (
          <Text size="sm" c="dimmed" lineClamp={2}>
            {task.description}
          </Text>
        )}

        {/* Badges */}
        <Group gap="xs" wrap="wrap">
          <Badge color={stageColors[task.stage]} variant="light" size="sm">
            {stageLabels[task.stage]}
          </Badge>
          <Badge color={agentStatusColors[task.agentStatus]} variant="light" size="sm">
            {agentStatusLabels[task.agentStatus]}
          </Badge>
          {task.isolation === 'WORKTREE' && (
            <Badge color="grape" variant="light" size="sm">
              Worktree
            </Badge>
          )}
          {task.branch && (
            <Badge color="pink" variant="outline" size="sm">
              {task.branch}
            </Badge>
          )}
        </Group>

        {/* Error message */}
        {hasError && (
          <Text size="xs" c="red" lineClamp={2}>
            Error: {task.lastError}
          </Text>
        )}

        {/* Footer with metadata */}
        <Group justify="space-between">
          <Text size="xs" c="dimmed">
            Priority: {task.priority}
          </Text>
          <Text size="xs" c="dimmed">
            {new Date(task.updatedAt).toLocaleDateString()}
          </Text>
        </Group>

        {/* Subtasks progress */}
        {task.plan?.subtasks && task.plan.subtasks.length > 0 && (
          <Text size="xs" c="dimmed">
            {task.plan.subtasks.filter((s) => s.status === 'completed').length} /{' '}
            {task.plan.subtasks.length} subtasks
          </Text>
        )}
      </Stack>
    </Card>
  );
}
