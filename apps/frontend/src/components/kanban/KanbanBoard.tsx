import { Box, Text, Badge, Flex } from '@mantine/core';
import { KanbanColumn } from './KanbanColumn';
import type { TaskStage } from '@codeveloper/types';

interface KanbanBoardProps {
  projectId: string;
}

const columns: Array<{ stage: TaskStage; label: string; color: string }> = [
  { stage: 'CREATING' as TaskStage, label: 'Creating', color: 'blue' },
  { stage: 'BACKLOG' as TaskStage, label: 'Backlog', color: 'gray' },
  { stage: 'PLANNING' as TaskStage, label: 'Planning', color: 'cyan' },
  { stage: 'CODING' as TaskStage, label: 'Coding', color: 'indigo' },
  { stage: 'REVIEW' as TaskStage, label: 'Review', color: 'violet' },
  { stage: 'HUMAN' as TaskStage, label: 'Human', color: 'orange' },
  { stage: 'COMPLETED' as TaskStage, label: 'Completed', color: 'green' },
  { stage: 'ARCHIVED' as TaskStage, label: 'Archived', color: 'dark' },
];

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  return (
    <Box
      h="100%"
      style={{
        display: 'flex',
        gap: '16px',
        padding: '20px',
        overflowX: 'auto',
        overflowY: 'hidden',
        background: 'var(--bg-primary)',
      }}
    >
      {columns.map((column) => (
        <Box
          key={column.stage}
          style={{
            flex: '0 0 280px',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          {/* Column Header */}
          <Flex
            px="md"
            py="sm"
            justify="space-between"
            align="center"
            style={{
              borderBottom: '1px solid var(--border-subtle)',
              background: 'var(--bg-tertiary)',
            }}
          >
            <Text size="sm" fw={600} c="var(--text-secondary)">
              {column.label}
            </Text>
            <Badge
              size="sm"
              variant="light"
              color={column.color}
              style={{ fontWeight: 600 }}
            >
              0
            </Badge>
          </Flex>

          {/* Column Content */}
          <Box
            p="sm"
            style={{
              flex: 1,
              overflowY: 'auto',
              minHeight: 200,
            }}
          >
            <KanbanColumn
              projectId={projectId}
              stage={column.stage}
              label={column.label}
              color={column.color}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
