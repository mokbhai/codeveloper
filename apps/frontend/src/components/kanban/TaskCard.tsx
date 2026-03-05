import {
  Card,
  Badge,
  Stack,
  Text,
  ActionIcon,
  Tooltip,
  Flex,
  Progress,
} from '@mantine/core';
import {
  IconTrash,
  IconEdit,
  IconPlayerPlay,
  IconRefresh,
  IconClock,
  IconGitBranch,
} from '@tabler/icons-react';
import type { Task, TaskStage, AgentStatus } from '@codeveloper/types';
import { ConfirmModal } from '../common/ConfirmModal';

interface TaskCardProps {
  task: Task;
  onDelete?: (taskId: string) => void;
  onEdit?: (task: Task) => void;
  onStart?: (taskId: string) => void;
  onRetry?: (taskId: string) => void;
  isDragging?: boolean;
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

function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return then.toLocaleDateString();
}

export function TaskCard({
  task,
  onDelete,
  onEdit,
  onStart,
  onRetry,
  isDragging = false,
}: TaskCardProps) {
  const canStart = task.stage === 'BACKLOG' || task.stage === 'PLANNING';
  const canRetry = task.agentStatus === 'FAILED';
  const hasError = !!task.lastError;
  const isRunning = task.agentStatus === 'RUNNING';

  return (
    <Card
      padding="sm"
      radius="md"
      style={{
        background: isDragging
          ? 'var(--bg-elevated)'
          : 'var(--bg-elevated)',
        border: hasError
          ? '1px solid var(--accent-red)'
          : '1px solid var(--border-default)',
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: 'all 0.15s ease',
        transform: isDragging ? 'scale(1.02)' : 'none',
        boxShadow: isDragging
          ? '0 8px 24px rgba(0, 0, 0, 0.3)'
          : 'none',
      }}
      onMouseEnter={(e) => {
        if (isDragging) return;
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = 'var(--border-strong)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
      }}
      onMouseLeave={(e) => {
        if (isDragging) return;
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = hasError
          ? 'var(--accent-red)'
          : 'var(--border-default)';
        e.currentTarget.style.boxShadow = 'none';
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
          <Flex gap={4} style={{ flexShrink: 0 }}>
            {canStart && onStart && (
              <Tooltip label="Start" position="top">
                <ActionIcon
                  size={22}
                  variant="subtle"
                  color="green"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStart(task.id);
                  }}
                  styles={{
                    root: { '&:hover': { background: 'var(--bg-hover)' } },
                  }}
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
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetry(task.id);
                  }}
                  styles={{
                    root: { '&:hover': { background: 'var(--bg-hover)' } },
                  }}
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
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(task);
                  }}
                  styles={{
                    root: { '&:hover': { background: 'var(--bg-hover)' } },
                  }}
                >
                  <IconEdit size={12} />
                </ActionIcon>
              </Tooltip>
            )}
            {onDelete && (
              <ConfirmModal
                title="Delete Task"
                message={
                  <>
                    Are you sure you want to delete the task{' '}
                    <strong>"{task.title}"</strong>? This action cannot be undone.
                  </>
                }
                confirmLabel="Delete"
                confirmColor="red"
                onConfirm={() => onDelete(task.id)}
                trigger={(open) => (
                  <Tooltip label="Delete" position="top">
                    <ActionIcon
                      size={22}
                      variant="subtle"
                      color="red"
                      onClick={(e) => {
                        e.stopPropagation();
                        open();
                      }}
                      styles={{
                        root: { '&:hover': { background: 'var(--bg-hover)' } },
                      }}
                    >
                      <IconTrash size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}
              />
            )}
          </Flex>
        </Flex>

        {/* Description */}
        {task.description && (
          <Text size="xs" c="var(--text-secondary)" lineClamp={2}>
            {task.description}
          </Text>
        )}

        {/* Progress Bar for Running Tasks */}
        {isRunning && (
          <Progress
            value={100}
            size="xs"
            animated
            color="blue"
            styles={{
              root: { background: 'var(--bg-tertiary)' },
            }}
          />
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
              root: {
                fontWeight: 500,
                ...(isRunning && { animation: 'pulse 2s infinite' }),
              },
            }}
          >
            {agentStatusLabels[task.agentStatus]}
          </Badge>
          {task.priority > 0 && (
            <Badge
              variant="outline"
              size="xs"
              styles={{
                root: {
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-tertiary)',
                },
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
          <Flex align="center" gap={4}>
            <IconClock size={12} style={{ color: 'var(--text-tertiary)' }} />
            <Text size="xs" c="var(--text-tertiary)">
              {formatRelativeTime(task.updatedAt)}
            </Text>
          </Flex>
          {task.branch && (
            <Badge
              variant="outline"
              size="xs"
              leftSection={<IconGitBranch size={10} />}
              styles={{
                root: {
                  borderColor: 'var(--accent-purple)',
                  color: 'var(--accent-purple)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '10px',
                },
              }}
            >
              {task.branch.length > 15
                ? `...${task.branch.slice(-12)}`
                : task.branch}
            </Badge>
          )}
        </Flex>
      </Stack>
    </Card>
  );
}
