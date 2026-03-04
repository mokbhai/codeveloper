import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { Project } from '@codeveloper/types';

export function useProjects() {
  const queryClient = useQueryClient();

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

  const createProjectMutation = useMutation({
    mutationFn: (dto: { name: string; path: string; gitUrl?: string; concurrency?: number }) =>
      apiClient.createProject(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  return {
    projects: projects as Project[],
    isLoading,
    error,
    refetch,
    createProject: createProjectMutation.mutate,
    isCreating: createProjectMutation.isPending,
  };
}
