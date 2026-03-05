import { useEffect, useState, useCallback, useRef } from 'react';
import { websocketService, ConnectionState } from '../services/websocket';
import type {
  TaskUpdatePayload,
  TaskStageChangedPayload,
  TaskProgressPayload,
  TaskCreatedPayload,
  TaskDeletedPayload,
  AgentLogPayload,
  AgentStatusChangedPayload,
  ErrorPayload,
} from '@codeveloper/types';

interface UseWebSocketOptions {
  /** Auto-connect on mount */
  autoConnect?: boolean;
  /** Project ID to join on connect */
  projectId?: string;
  /** Enable/disable automatic reconnection */
  enableReconnect?: boolean;
}

interface UseWebSocketReturn {
  /** Current connection state */
  connectionState: ConnectionState;
  /** Whether WebSocket is connected */
  isConnected: boolean;
  /** Connect to WebSocket server */
  connect: () => void;
  /** Disconnect from WebSocket server */
  disconnect: () => void;
  /** Join a project room */
  joinProject: (projectId: string) => void;
  /** Leave the current project room */
  leaveProject: () => void;
  /** Current project ID */
  currentProjectId: string | null;
  /** Subscribe to task updates */
  onTaskUpdate: (handler: (payload: TaskUpdatePayload) => void) => () => void;
  /** Subscribe to task stage changes */
  onTaskStageChanged: (handler: (payload: TaskStageChangedPayload) => void) => () => void;
  /** Subscribe to task progress */
  onTaskProgress: (handler: (payload: TaskProgressPayload) => void) => () => void;
  /** Subscribe to task creation */
  onTaskCreated: (handler: (payload: TaskCreatedPayload) => void) => () => void;
  /** Subscribe to task deletion */
  onTaskDeleted: (handler: (payload: TaskDeletedPayload) => void) => () => void;
  /** Subscribe to agent logs */
  onAgentLog: (handler: (payload: AgentLogPayload) => void) => () => void;
  /** Subscribe to agent status changes */
  onAgentStatusChanged: (handler: (payload: AgentStatusChangedPayload) => void) => () => void;
  /** Subscribe to error events */
  onError: (handler: (payload: ErrorPayload) => void) => () => void;
}

/**
 * React hook for WebSocket real-time updates
 *
 * Features:
 * - Automatic connection management
 * - Project room subscription
 * - Type-safe event handlers
 * - Connection state tracking
 * - Automatic cleanup on unmount
 *
 * @example
 * ```tsx
 * const { connectionState, joinProject, onTaskUpdate } = useWebSocket({
 *   autoConnect: true,
 *   projectId: 'project-123',
 * });
 *
 * useEffect(() => {
 *   const unsubscribe = onTaskUpdate((payload) => {
 *     console.log('Task updated:', payload);
 *   });
 *   return unsubscribe;
 * }, [onTaskUpdate]);
 * ```
 */
export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const { autoConnect = true, projectId, enableReconnect = true } = options;

  const [connectionState, setConnectionState] = useState<ConnectionState>(
    ConnectionState.DISCONNECTED
  );
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const unsubscribersRef = useRef<(() => void)[]>([]);

  // Track connection state
  useEffect(() => {
    const unsubscribe = websocketService.onConnectionStateChange((state) => {
      setConnectionState(state);
    });
    unsubscribersRef.current.push(unsubscribe);
    return unsubscribe;
  }, []);

  // Connect on mount if autoConnect is true
  useEffect(() => {
    if (autoConnect) {
      websocketService.connect();
    }

    return () => {
      // Clean up all subscriptions on unmount
      unsubscribersRef.current.forEach((unsub) => unsub());
      unsubscribersRef.current = [];

      if (!enableReconnect) {
        websocketService.disconnect();
      }
    };
  }, [autoConnect, enableReconnect]);

  // Join project when projectId changes
  useEffect(() => {
    if (projectId && websocketService.isConnected()) {
      websocketService.joinProject(projectId);
      // Defer state update to avoid synchronous setState in effect
      const timer = setTimeout(() => setCurrentProjectId(projectId), 0);
      return () => {
        clearTimeout(timer);
        if (websocketService.getCurrentProjectId() === projectId) {
          websocketService.leaveProject();
          setCurrentProjectId(null);
        }
      };
    }

    return () => {
      if (projectId && websocketService.getCurrentProjectId() === projectId) {
        websocketService.leaveProject();
      }
    };
  }, [projectId]);

  const connect = useCallback(() => {
    websocketService.connect();
  }, []);

  const disconnect = useCallback(() => {
    websocketService.disconnect();
    setCurrentProjectId(null);
  }, []);

  const joinProject = useCallback((id: string) => {
    websocketService.joinProject(id);
    setCurrentProjectId(id);
  }, []);

  const leaveProject = useCallback(() => {
    websocketService.leaveProject();
    setCurrentProjectId(null);
  }, []);

  // Event subscription helpers that track unsubscribers
  const createSubscription = useCallback(
    <T>(subscribe: (handler: (payload: T) => void) => () => void) =>
      (handler: (payload: T) => void) => {
        const unsubscribe = subscribe(handler);
        unsubscribersRef.current.push(unsubscribe);
        return unsubscribe;
      },
    []
  );

  return {
    connectionState,
    isConnected: connectionState === ConnectionState.CONNECTED,
    connect,
    disconnect,
    joinProject,
    leaveProject,
    currentProjectId,
    onTaskUpdate: createSubscription((h) => websocketService.onTaskUpdate(h)),
    onTaskStageChanged: createSubscription((h) => websocketService.onTaskStageChanged(h)),
    onTaskProgress: createSubscription((h) => websocketService.onTaskProgress(h)),
    onTaskCreated: createSubscription((h) => websocketService.onTaskCreated(h)),
    onTaskDeleted: createSubscription((h) => websocketService.onTaskDeleted(h)),
    onAgentLog: createSubscription((h) => websocketService.onAgentLog(h)),
    onAgentStatusChanged: createSubscription((h) => websocketService.onAgentStatusChanged(h)),
    onError: createSubscription((h) => websocketService.onError(h)),
  };
}

export type { UseWebSocketReturn, UseWebSocketOptions };
