import { useQuery } from '@tanstack/react-query';
import type { Project } from '@codeveloper/types';

// TODO: Implement actual API call in Task 17 when API client is set up
// For now, this is a stub to allow the layout components to work
export function useProjects() {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      // Placeholder - will be replaced with actual API call
      return [];
    },
  });
}
