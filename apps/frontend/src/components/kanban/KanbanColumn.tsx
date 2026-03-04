import { useCallback } from 'react';
import { Box, Text, Center } from '@mantine/core';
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

  const columnTasks = tasks.filter((task) => task.stage === stage);

  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.setData('sourceStage', stage);
  }, [stage]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const sourceStage = e.dataTransfer.getData('sourceStage');
    if (taskId && sourceStage !== stage) {
      moveTask(taskId, stage);
    }
  }, [moveTask, stage]);

  const handleDelete = useCallback((taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(taskId);
    }
  }, [deleteTask]);

  const handleEdit = useCallback((task: Task) => {
    console.log('Edit task:', task);
  }, []);

  const handleStart = useCallback((taskId: string) => {
    console.log('Start task:', taskId);
  }, []);

  const handleRetry = useCallback(async (taskId: string) => {
    console.log('Retry task:', taskId);
  }, []);

  return (
    <Box
      h="100%"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minHeight: 100,
      }}
    >
      {columnTasks.length === 0 ? (
        <Center py="xl">
          <Box
            p="md"
            style={{
              textAlign: 'center',
              border: '2px dashed var(--border-default)',
              borderRadius: 'var(--radius-md)',
              width: '100%',
            }}
          >
            <Text size="xs" c="var(--text-tertiary)">
              No tasks
            </Text>
          </Box>
        </Center>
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
    </Box>
  );
}
