import { notifications } from '@mantine/notifications';

/**
 * Notification Service
 *
 * Wrapper around Mantine notifications for consistent usage across the app.
 * Provides type-safe notification methods with default configurations.
 */

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface NotificationOptions {
  title?: string;
  message: string;
  autoClose?: number | false;
  withCloseButton?: boolean;
}

const defaultOptions: Partial<NotificationOptions> = {
  autoClose: 5000,
  withCloseButton: true,
};

/**
 * Show a success notification
 */
export function showSuccess(options: NotificationOptions): void {
  notifications.show({
    ...defaultOptions,
    ...options,
    color: 'green',
    title: options.title || 'Success',
  });
}

/**
 * Show an error notification
 */
export function showError(options: NotificationOptions): void {
  notifications.show({
    ...defaultOptions,
    ...options,
    color: 'red',
    title: options.title || 'Error',
    autoClose: options.autoClose ?? 8000, // Longer for errors
  });
}

/**
 * Show a warning notification
 */
export function showWarning(options: NotificationOptions): void {
  notifications.show({
    ...defaultOptions,
    ...options,
    color: 'yellow',
    title: options.title || 'Warning',
  });
}

/**
 * Show an info notification
 */
export function showInfo(options: NotificationOptions): void {
  notifications.show({
    ...defaultOptions,
    ...options,
    color: 'blue',
    title: options.title || 'Info',
  });
}

/**
 * Show a notification based on type
 */
export function showNotification(type: NotificationType, options: NotificationOptions): void {
  switch (type) {
    case 'success':
      showSuccess(options);
      break;
    case 'error':
      showError(options);
      break;
    case 'warning':
      showWarning(options);
      break;
    case 'info':
      showInfo(options);
      break;
  }
}

/**
 * Clear all notifications
 */
export function clearAll(): void {
  notifications.clean();
}

/**
 * Clear a specific notification by ID
 */
export function clearNotification(id: string): void {
  notifications.hide(id);
}

/**
 * Notification service object for convenient imports
 */
export const notificationService = {
  success: showSuccess,
  error: showError,
  warning: showWarning,
  info: showInfo,
  show: showNotification,
  clearAll,
  clear: clearNotification,
};

export default notificationService;
