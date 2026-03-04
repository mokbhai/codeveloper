import { SimpleGrid, Container, LoadingOverlay } from '@mantine/core';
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
  { stage: 'HUMAN' as TaskStage, label: 'Human Review', color: 'orange' },
  { stage: 'COMPLETED' as TaskStage, label: 'Completed', color: 'green' },
  { stage: 'ARCHIVED' as TaskStage, label: 'Archived', color: 'dark' },
];

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  if (!projectId) {
    return (
      <Container py="xl">
        <LoadingOverlay visible={false} />
        <div>Please select a project to view the Kanban board.</div>
      </Container>
    );
  }

  return (
    <Container fluid px="xl" py="xl">
      <SimpleGrid
        cols={{
          base: 1,
          sm: 2,
          md: 3,
          lg: 4,
          xl: 5,
        }}
        spacing="md"
      >
        {columns.map((column) => (
          <KanbanColumn
            key={column.stage}
            projectId={projectId}
            stage={column.stage}
            label={column.label}
            color={column.color}
          />
        ))}
      </SimpleGrid>
    </Container>
  );
}
