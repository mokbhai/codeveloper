export interface Project {
  id: string;
  name: string;
  path: string;
  gitUrl: string | null;
  isActive: boolean;
  concurrency: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectSettings {
  id: string;
  projectId: string;
  defaultIsolation: 'WORKTREE' | 'DIRECT';
  autoMerge: boolean;
  qaEnabled: boolean;
  createdAt: Date;
}

export interface CreateProjectDto {
  name: string;
  path: string;
  gitUrl?: string;
  concurrency?: number;
  settings?: {
    defaultIsolation?: 'WORKTREE' | 'DIRECT';
    autoMerge?: boolean;
    qaEnabled?: boolean;
  };
}

export interface UpdateProjectDto {
  name?: string;
  path?: string;
  gitUrl?: string;
  isActive?: boolean;
  concurrency?: number;
}

export interface UpdateProjectSettingsDto {
  defaultIsolation?: 'WORKTREE' | 'DIRECT';
  autoMerge?: boolean;
  qaEnabled?: boolean;
}
