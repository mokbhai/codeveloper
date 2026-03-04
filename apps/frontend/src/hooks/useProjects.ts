import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { Project } from '@codeveloper/types';

export function useProjects() {
  const {
    data: projects = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects'],
    queryFn: () => apiClient.getProjects(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    projects: projects as Project[],
    isLoading,
    error,
    refetch,
  };
}
