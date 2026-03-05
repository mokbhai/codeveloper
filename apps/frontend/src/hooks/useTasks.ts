import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import { apiClient } from '../lib/api';
import { socketClient } from '../lib/socket';
import type {
  TaskUpdatePayload,
  TaskStageChangedPayload,
  TaskProgressPayload,
  TaskDeletedPayload,
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  TaskStage,
  AgentStatus,
} from '@codeveloper/types';

// Define SocketEvent as a const object to match socket.ts
const SocketEvent = {
  JOIN_PROJECT: 'join_project',
  LEAVE_PROJECT: 'leave_project',
  PROJECT_JOINED: 'project_joined',
  PROJECT_LEFT: 'project_left',
  TASK_UPDATE: 'task_update',
  TASK_STAGE_CHANGED: 'task_stage_changed',
  TASK_PROGRESS: 'task_progress',
  TASK_CREATED: 'task_created',
  TASK_DELETED: 'task_deleted',
  AGENT_LOG: 'agent_log',
  AGENT_STATUS_CHANGED: 'agent_status_changed',
  ERROR: 'error',
} as const;

export function useTasks(projectId: string | undefined) {
  const queryClient = useQueryClient();

  // Fetch tasks for the current project
  const {
    data: tasks = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => (projectId ? apiClient.getTasks(projectId) : Promise.resolve([])),
    enabled: !!projectId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Setup WebSocket listeners for real-time updates
  useEffect(() => {
    if (!projectId) return;

    // Join the project room
    socketClient.joinProject(projectId);

    // Handle task updates
    const handleTaskUpdate = (data: unknown) => {
      const message = data as { data: TaskUpdatePayload };
      const { taskId, update } = message.data;

      queryClient.setQueryData<Task[]>(['tasks', projectId], (oldTasks = []) => {
        return oldTasks.map((task) => {
          if (task.id === taskId) {
            const updatedTask = { ...task };
            // Only update fields that are present in the update payload
            if (update.title !== undefined) updatedTask.title = update.title;
            if (update.description !== undefined) updatedTask.description = update.description;
            if (update.stage !== undefined) updatedTask.stage = update.stage;
            if (update.agentStatus !== undefined) updatedTask.agentStatus = update.agentStatus;
            if (update.branch !== undefined) updatedTask.branch = update.branch;
            if (update.lastError !== undefined) updatedTask.lastError = update.lastError;
            if (update.workerId !== undefined) updatedTask.workerId = update.workerId;
            if (update.priority !== undefined) updatedTask.priority = update.priority;
            if (update.updatedAt !== undefined) updatedTask.updatedAt = new Date(update.updatedAt);
            // Note: spec, plan, implementation, qaResult are handled as strings in WebSocket
            // but should be parsed/processed separately if needed
            return updatedTask;
          }
          return task;
        });
      });
    };

    // Handle task stage changes
    const handleTaskStageChanged = (data: unknown) => {
      const message = data as { data: TaskStageChangedPayload };
      const { taskId, newStage } = message.data;

      queryClient.setQueryData<Task[]>(['tasks', projectId], (oldTasks = []) => {
        return oldTasks.map((task) =>
          task.id === taskId ? { ...task, stage: newStage as TaskStage } : task
        );
      });
    };

    // Handle task progress
    const handleTaskProgress = (data: unknown) => {
      const message = data as { data: TaskProgressPayload };
      const { taskId, agentStatus } = message.data;

      queryClient.setQueryData<Task[]>(['tasks', projectId], (oldTasks = []) => {
        return oldTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                agentStatus: agentStatus as AgentStatus,
              }
            : task
        );
      });
    };

    // Handle new tasks created
    const handleTaskCreated = () => {
      // Invalidate and refetch tasks when a new task is created
      queryClient.invalidateQueries({
        queryKey: ['tasks', projectId],
      });
    };

    // Handle task deletion
    const handleTaskDeleted = (data: unknown) => {
      const message = data as { data: TaskDeletedPayload };
      const { taskId } = message.data;

      queryClient.setQueryData<Task[]>(['tasks', projectId], (oldTasks = []) => {
        return oldTasks.filter((task) => task.id !== taskId);
      });
    };

    // Register listeners
    socketClient.onTaskUpdate(handleTaskUpdate);
    socketClient.onTaskStageChanged(handleTaskStageChanged);
    socketClient.onTaskProgress(handleTaskProgress);
    socketClient.onTaskCreated(handleTaskCreated);
    socketClient.onTaskDeleted(handleTaskDeleted);

    // Cleanup on unmount or project change
    return () => {
      socketClient.off(SocketEvent.TASK_UPDATE, handleTaskUpdate);
      socketClient.off(SocketEvent.TASK_STAGE_CHANGED, handleTaskStageChanged);
      socketClient.off(SocketEvent.TASK_PROGRESS, handleTaskProgress);
      socketClient.off(SocketEvent.TASK_CREATED, handleTaskCreated);
      socketClient.off(SocketEvent.TASK_DELETED, handleTaskDeleted);

      if (socketClient.currentProjectId === projectId) {
        socketClient.leaveProject();
      }
    };
  }, [projectId, queryClient]);

  // Create task mutation
  const createTask = useMutation({
    mutationFn: (dto: CreateTaskDto) => {
      if (!projectId) throw new Error('Project ID is required');
      return apiClient.createTask(projectId, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['tasks', projectId],
      });
    },
  });

  // Update task mutation
  const updateTask = useMutation({
    mutationFn: ({ taskId, dto }: { taskId: string; dto: UpdateTaskDto }) =>
      apiClient.updateTask(taskId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['tasks', projectId],
      });
    },
  });

  // Delete task mutation
  const deleteTask = useMutation({
    mutationFn: (taskId: string) => apiClient.deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['tasks', projectId],
      });
    },
  });

  // Helper function to move tasks between stages
  const moveTask = useCallback(
    (taskId: string, newStage: TaskStage) => {
      updateTask.mutate({
        taskId,
        dto: { stage: newStage },
      });
    },
    [updateTask]
  );

  return {
    tasks,
    isLoading,
    error,
    refetch,
    createTask: createTask.mutateAsync,
    updateTask: updateTask.mutateAsync,
    deleteTask: deleteTask.mutateAsync,
    moveTask,
    isCreating: createTask.isPending,
    isUpdating: updateTask.isPending,
    isDeleting: deleteTask.isPending,
  };
}

export type UseTasksReturn = ReturnType<typeof useTasks>;
