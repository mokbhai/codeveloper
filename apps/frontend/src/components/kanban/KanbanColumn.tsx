import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Text, Center } from '@mantine/core';
import { TaskCard } from './TaskCard';
import type { Task, TaskStage } from '@codeveloper/types';

interface KanbanColumnProps {
  projectId: string;
  stage: TaskStage;
  label: string;
  color: string;
  tasks: Task[];
  onDelete?: (taskId: string) => void;
}

interface SortableTaskCardProps {
  task: Task;
  onDelete?: (taskId: string) => void;
}

function SortableTaskCard({ task, onDelete }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onDelete={onDelete} isDragging={isDragging} />
    </div>
  );
}

export function KanbanColumn({
  stage,
  tasks,
  onDelete,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
    data: {
      type: 'column',
      stage,
    },
  });

  return (
    <Box
      ref={setNodeRef}
      p="sm"
      h="100%"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        overflowY: 'auto',
        minHeight: 200,
        transition: 'all 0.2s ease',
        background: isOver
          ? 'linear-gradient(180deg, rgba(59, 130, 246, 0.05) 0%, transparent 100%)'
          : 'transparent',
      }}
    >
      {tasks.length === 0 ? (
        <Center py="xl" style={{ flex: 1 }}>
          <Box
            p="lg"
            style={{
              textAlign: 'center',
              border: '2px dashed var(--border-default)',
              borderRadius: 'var(--radius-md)',
              width: '100%',
              transition: 'all 0.2s ease',
              borderColor: isOver ? 'var(--accent-blue)' : 'var(--border-default)',
              background: isOver ? 'rgba(59, 130, 246, 0.03)' : 'transparent',
            }}
          >
            <Text size="xs" c="var(--text-tertiary)" fw={500}>
              {isOver ? 'Drop here' : 'No tasks'}
            </Text>
          </Box>
        </Center>
      ) : (
        tasks.map((task) => (
          <SortableTaskCard key={task.id} task={task} onDelete={onDelete} />
        ))
      )}
    </Box>
  );
}
