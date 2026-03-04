import { useCallback } from 'react';
import { Paper, Stack, Text, Title, Group, Badge } from '@mantine/core';
import { useTasks } from '../../hooks/useTasks';
import { TaskCard } from './TaskCard';
import type { TaskStage, Task } from '@codeveloper/types';

interface KanbanColumnProps {
  projectId: string;
  stage: TaskStage;
  label: string;
  color: string;
}

export function KanbanColumn({ projectId, stage, label, color }: KanbanColumnProps) {
  const { tasks, moveTask, deleteTask } = useTasks(projectId);

  // Filter tasks for this column
  const columnTasks = tasks.filter((task) => task.stage === stage);

  // Handle drag start
  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.setData('sourceStage', stage);
  }, [stage]);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    const taskId = e.dataTransfer.getData('taskId');
    const sourceStage = e.dataTransfer.getData('sourceStage');

    if (taskId && sourceStage !== stage) {
      moveTask(taskId, stage);
    }
  }, [moveTask, stage]);

  // Handle task actions
  const handleDelete = useCallback((taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(taskId);
    }
  }, [deleteTask]);

  const handleEdit = useCallback((task: Task) => {
    // TODO: Open edit modal
    console.log('Edit task:', task);
  }, []);

  const handleStart = useCallback((taskId: string) => {
    // TODO: Implement start task logic
    console.log('Start task:', taskId);
  }, []);

  const handleRetry = useCallback(async (taskId: string) => {
    // TODO: Implement retry logic
    console.log('Retry task:', taskId);
  }, []);

  return (
    <Paper
      shadow="sm"
      p="md"
      radius="md"
      withBorder
      style={{
        height: '100%',
        minHeight: '500px',
        display: 'flex',
        flexDirection: 'column',
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Stack gap="sm" style={{ flex: 1 }}>
        {/* Column Header */}
        <Group justify="space-between">
          <Title order={5}>{label}</Title>
          <Badge color={color} variant="light">
            {columnTasks.length}
          </Badge>
        </Group>

        {/* Task List */}
        <Stack gap="sm" style={{ flex: 1 }}>
          {columnTasks.length === 0 ? (
            <Text size="sm" c="dimmed" ta="center" py="xl">
              No tasks
            </Text>
          ) : (
            columnTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                style={{ cursor: 'grab' }}
              >
                <TaskCard
                  task={task}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                  onStart={handleStart}
                  onRetry={handleRetry}
                />
              </div>
            ))
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
