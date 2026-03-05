/**
 * Services Index
 *
 * Central export for all frontend services
 */

// API Client
export { apiClient, projectsApi, tasksApi, apiKeysApi } from './api/client';

// WebSocket Service
export { websocketService, WebSocketService, ConnectionState } from './websocket';

// Notification Service
export {
  notificationService,
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showNotification,
  clearAll,
  clearNotification,
} from './notifications';

// Theme Service
export {
  ThemeProvider,
  useTheme,
  ThemeContext,
} from './theme';
