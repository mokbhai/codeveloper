/**
 * Hooks Index
 *
 * Central export for all frontend hooks
 */

// Query hooks
export { useProjects } from './useProjects';
export { useTasks } from './useTasks';

// WebSocket hook
export { useWebSocket } from './useWebSocket';

// Re-export types
export type { UseWebSocketReturn, UseWebSocketOptions } from './useWebSocket';
