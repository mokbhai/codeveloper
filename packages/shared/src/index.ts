// Shared utilities and types for the cowork monorepo

// Example shared type
export interface User {
  id: string;
  name: string;
  email: string;
}

// Example shared utility
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

// Example shared constant
export const API_VERSION = 'v1';
