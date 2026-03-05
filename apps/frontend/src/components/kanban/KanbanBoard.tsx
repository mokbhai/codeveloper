import { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Box, Text, Badge, Flex, Paper } from '@mantine/core';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { useTasks } from '../../hooks/useTasks';
import type { Task, TaskStage } from '@codeveloper/types';

interface KanbanBoardProps {
  projectId: string;
}

const COLUMNS: Array<{ stage: TaskStage; label: string; color: string }> = [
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
  const { tasks, moveTask, deleteTask } = useTasks(projectId);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const tasksByStage = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    COLUMNS.forEach((col) => {
      grouped[col.stage] = [];
    });
    tasks.forEach((task) => {
      if (grouped[task.stage]) {
        grouped[task.stage].push(task);
      }
    });
    return grouped;
  }, [tasks]);

  const findTaskById = useCallback(
    (id: UniqueIdentifier): Task | undefined => {
      return tasks.find((task) => task.id === id);
    },
    [tasks]
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      setActiveTask(findTaskById(active.id) ?? null);
    },
    [findTaskById]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeTask = findTaskById(active.id);
      if (!activeTask) return;

      const overId = over.id;
      const overTask = findTaskById(overId);

      // Check if dragging over a column (drop zone)
      const overStage = COLUMNS.find((col) => col.stage === overId);

      if (overStage && activeTask.stage !== overStage.stage) {
        moveTask(activeTask.id, overStage.stage);
        return;
      }

      // Check if dragging over another task
      if (overTask && activeTask.stage !== overTask.stage) {
        moveTask(activeTask.id, overTask.stage);
      }
    },
    [findTaskById, moveTask]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      if (over && active.id !== over.id) {
        const activeTask = findTaskById(active.id);
        const overTask = findTaskById(over.id);

        if (activeTask && overTask && activeTask.stage === overTask.stage) {
          // Same column reordering could be handled here if needed
          // For now, we just keep the order as-is
        }
      }

      setActiveTask(null);
    },
    [findTaskById]
  );

  const handleDelete = useCallback(
    (taskId: string) => {
      if (window.confirm('Are you sure you want to delete this task?')) {
        deleteTask(taskId);
      }
    },
    [deleteTask]
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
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
        {COLUMNS.map((column) => {
          const columnTasks = tasksByStage[column.stage] ?? [];
          const taskIds = columnTasks.map((t) => t.id);

          return (
            <SortableContext
              key={column.stage}
              id={column.stage}
              items={taskIds}
              strategy={verticalListSortingStrategy}
            >
              <Paper
                shadow="sm"
                style={{
                  flex: '0 0 300px',
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'var(--bg-secondary)',
                  borderRadius: '12px',
                  border: '1px solid var(--border-subtle)',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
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
                  <Flex align="center" gap="xs">
                    <Box
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background:
                          column.color === 'blue'
                            ? 'var(--accent-blue)'
                            : column.color === 'gray'
                              ? 'var(--text-tertiary)'
                              : column.color === 'cyan'
                                ? '#00bcd4'
                                : column.color === 'indigo'
                                  ? '#7c4dff'
                                  : column.color === 'violet'
                                    ? '#aa00ff'
                                    : column.color === 'orange'
                                      ? 'var(--accent-orange)'
                                      : column.color === 'green'
                                        ? 'var(--accent-green)'
                                        : 'var(--text-tertiary)',
                      }}
                    />
                    <Text size="sm" fw={600} c="var(--text-secondary)">
                      {column.label}
                    </Text>
                  </Flex>
                  <Badge
                    size="sm"
                    variant="light"
                    color={column.color}
                    style={{ fontWeight: 600, minWidth: '28px' }}
                  >
                    {columnTasks.length}
                  </Badge>
                </Flex>

                {/* Column Content */}
                <KanbanColumn
                  projectId={projectId}
                  stage={column.stage}
                  label={column.label}
                  color={column.color}
                  tasks={columnTasks}
                  onDelete={handleDelete}
                />
              </Paper>
            </SortableContext>
          );
        })}
      </Box>

      {/* Drag Overlay - shows the task being dragged */}
      <DragOverlay adjustScale={false}>
        {activeTask ? (
          <Box
            style={{
              opacity: 0.95,
              transform: 'rotate(2deg)',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
              cursor: 'grabbing',
            }}
          >
            <TaskCard task={activeTask} isDragging />
          </Box>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
