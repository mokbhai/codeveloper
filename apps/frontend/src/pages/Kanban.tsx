import { useState } from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Modal,
  TextInput,
  Textarea,
  NumberInput,
  Select,
  Group,
  Stack,
  ActionIcon,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconFolder, IconChevronDown, IconRefresh, IconSettings } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import { useTasks } from '../hooks/useTasks';
import { KanbanBoard } from '../components/kanban/KanbanBoard';

export function Kanban() {
  const navigate = useNavigate();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState(5);

  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectPath, setNewProjectPath] = useState('');
  const [newProjectGitUrl, setNewProjectGitUrl] = useState('');
  const [newProjectConcurrency, setNewProjectConcurrency] = useState(2);

  const { projects, createProject, isCreating, refetch } = useProjects();
  const { createTask, isCreating: isCreatingTask } = useTasks(selectedProjectId || undefined);

  const projectOptions = projects.map((project) => ({
    value: project.id,
    label: project.name,
  }));

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleCreateTask = async () => {
    if (!selectedProjectId || !newTaskTitle.trim()) return;

    try {
      await createTask({
        projectId: selectedProjectId,
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim() || undefined,
      });
      notifications.show({
        title: 'Task created',
        message: 'Your task was created and queued.',
        color: 'green',
      });
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskPriority(5);
      setIsCreateModalOpen(false);
    } catch (error) {
      notifications.show({
        title: 'Failed to create task',
        message: error instanceof Error ? error.message : 'Please try again.',
        color: 'red',
      });
    }
  };

  const handleCreateProject = () => {
    if (!newProjectName.trim() || !newProjectPath.trim()) return;
    createProject(
      { name: newProjectName, path: newProjectPath, gitUrl: newProjectGitUrl || undefined, concurrency: newProjectConcurrency },
      { onSuccess: () => { setNewProjectName(''); setNewProjectPath(''); setNewProjectGitUrl(''); setNewProjectConcurrency(2); setIsProjectModalOpen(false); } }
    );
  };

  return (
    <Box h="100vh" style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <Box
        component="header"
        px="lg"
        py="md"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
        }}
      >
        <Flex justify="space-between" align="center" gap="md">
          {/* Logo & Project Name */}
          <Flex align="center" gap="md">
            <Box
              style={{
                background: 'var(--gradient-primary)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 12px',
              }}
            >
              <Text size="sm" fw={700} c="white" style={{ letterSpacing: '-0.5px' }}>
                CoDeveloper
              </Text>
            </Box>
            {selectedProject && (
              <>
                <Text c="var(--text-tertiary)">/</Text>
                <Flex align="center" gap="xs">
                  <IconFolder size={16} style={{ color: 'var(--accent-blue)' }} />
                  <Text size="sm" fw={500}>{selectedProject.name}</Text>
                </Flex>
              </>
            )}
          </Flex>

          {/* Actions */}
          <Flex align="center" gap="sm">
            <Button
              size="sm"
              variant="light"
              leftSection={<IconSettings size={14} />}
              onClick={() => navigate('/settings')}
              styles={{
                root: {
                  background: 'transparent',
                  border: '1px solid var(--border-default)',
                  color: 'var(--text-secondary)',
                  '&:hover': { background: 'var(--bg-hover)', borderColor: 'var(--border-strong)' },
                },
              }}
            >
              Settings
            </Button>
            {selectedProjectId && (
              <Button
                size="sm"
                variant="filled"
                leftSection={<IconPlus size={16} />}
                onClick={() => setIsCreateModalOpen(true)}
                style={{
                  background: 'var(--gradient-primary)',
                  border: 'none',
                  fontWeight: 500,
                }}
              >
                New Task
              </Button>
            )}
          </Flex>
        </Flex>
      </Box>

      {/* Project Bar */}
      <Box
        px="lg"
        py="sm"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
        }}
      >
        <Flex align="center" gap="md">
          <Text size="xs" fw={600} c="var(--text-tertiary)" tt="uppercase" style={{ minWidth: 70 }}>
            Project
          </Text>

          <Select
            placeholder="Select a project..."
            data={projectOptions}
            value={selectedProjectId}
            onChange={(value) => setSelectedProjectId(value)}
            searchable
            clearable
            size="sm"
            style={{ flex: 1, maxWidth: 320 }}
            styles={{
              input: {
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-primary)',
                '&:focus': { borderColor: 'var(--accent-blue)' },
              },
              dropdown: { background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' },
              option: { color: 'var(--text-primary)', '&:hover': { background: 'var(--bg-hover)' } },
            }}
            rightSection={<IconChevronDown size={14} style={{ color: 'var(--text-tertiary)' }} />}
          />

          <Button
            size="sm"
            variant="light"
            leftSection={<IconPlus size={14} />}
            onClick={() => setIsProjectModalOpen(true)}
            styles={{
              root: {
                background: 'transparent',
                border: '1px solid var(--border-default)',
                color: 'var(--text-secondary)',
                '&:hover': { background: 'var(--bg-hover)', borderColor: 'var(--border-strong)' },
              },
            }}
          >
            New Project
          </Button>

          <ActionIcon
            size="sm"
            variant="light"
            onClick={() => refetch()}
            styles={{
              root: {
                background: 'transparent',
                border: '1px solid var(--border-default)',
                color: 'var(--text-tertiary)',
                '&:hover': { background: 'var(--bg-hover)' },
              },
            }}
          >
            <IconRefresh size={14} />
          </ActionIcon>
        </Flex>
      </Box>

      {/* Main Content */}
      <Box flex={1} style={{ overflow: 'hidden', position: 'relative' }}>
        {selectedProjectId ? (
          <KanbanBoard projectId={selectedProjectId} />
        ) : (
          <Flex h="100%" direction="column" align="center" justify="center" gap="lg">
            <Box
              style={{
                padding: '48px',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'center',
                maxWidth: 400,
              }}
            >
              <Text size="48px" mb="md">📋</Text>
              <Text size="lg" fw={600} mb="xs" c="var(--text-primary)">No Project Selected</Text>
              <Text size="sm" c="var(--text-secondary)" mb="lg">
                Select a project from the dropdown or create a new one to get started
              </Text>
              <Button
                variant="light"
                leftSection={<IconPlus size={16} />}
                onClick={() => setIsProjectModalOpen(true)}
                styles={{
                  root: {
                    background: 'var(--gradient-subtle)',
                    border: '1px solid var(--accent-blue)',
                    color: 'var(--accent-blue)',
                  },
                }}
              >
                Create Project
              </Button>
            </Box>
          </Flex>
        )}
      </Box>

      {/* Create Task Modal */}
      <Modal
        opened={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={<Text fw={600}>Create New Task</Text>}
        centered
        size="md"
        styles={{
          content: { background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' },
          header: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' },
          title: { color: 'var(--text-primary)' },
          close: { color: 'var(--text-secondary)', '&:hover': { color: 'var(--text-primary)' } },
        }}
      >
        <Stack gap="md" py="md">
          <TextInput
            label="Task Title"
            placeholder="Enter task title"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.currentTarget.value)}
            required
            autoFocus
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' },
            }}
          />
          <Textarea
            label="Description"
            placeholder="Enter task description"
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.currentTarget.value)}
            minRows={3}
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' },
            }}
          />
          <NumberInput
            label="Priority"
            description="Higher number = higher priority"
            value={newTaskPriority}
            onChange={(val) => setNewTaskPriority(val as number)}
            min={0}
            max={10}
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              description: { color: 'var(--text-tertiary)' },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' },
            }}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" onClick={() => setIsCreateModalOpen(false)} style={{ color: 'var(--text-secondary)' }}>Cancel</Button>
            <Button onClick={handleCreateTask} disabled={!newTaskTitle.trim() || isCreatingTask} loading={isCreatingTask} style={{ background: 'var(--accent-blue)' }}>Create Task</Button>
          </Group>
        </Stack>
      </Modal>

      {/* Create Project Modal */}
      <Modal
        opened={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        title={<Text fw={600}>Create New Project</Text>}
        centered
        size="md"
        styles={{
          content: { background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' },
          header: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' },
          title: { color: 'var(--text-primary)' },
          close: { color: 'var(--text-secondary)', '&:hover': { color: 'var(--text-primary)' } },
        }}
      >
        <Stack gap="md" py="md">
          <TextInput
            label="Project Name"
            placeholder="Enter project name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.currentTarget.value)}
            required
            autoFocus
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' },
            }}
          />
          <TextInput
            label="Project Path"
            placeholder="/path/to/project"
            description="The file system path where the project is located"
            value={newProjectPath}
            onChange={(e) => setNewProjectPath(e.currentTarget.value)}
            required
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              description: { color: 'var(--text-tertiary)' },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', fontFamily: "'JetBrains Mono', monospace", fontSize: '13px' },
            }}
          />
          <TextInput
            label="Git Repository URL"
            placeholder="https://github.com/user/repo"
            description="Optional: Link to the Git repository"
            value={newProjectGitUrl}
            onChange={(e) => setNewProjectGitUrl(e.currentTarget.value)}
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              description: { color: 'var(--text-tertiary)' },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', fontFamily: "'JetBrains Mono', monospace", fontSize: '13px' },
            }}
          />
          <NumberInput
            label="Concurrency"
            description="Number of parallel agents to run"
            value={newProjectConcurrency}
            onChange={(val) => setNewProjectConcurrency(val as number)}
            min={1}
            max={10}
            styles={{
              label: { color: 'var(--text-secondary)', fontWeight: 500 },
              description: { color: 'var(--text-tertiary)' },
              input: { background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' },
            }}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" onClick={() => setIsProjectModalOpen(false)} style={{ color: 'var(--text-secondary)' }}>Cancel</Button>
            <Button onClick={handleCreateProject} disabled={!newProjectName.trim() || !newProjectPath.trim() || isCreating} loading={isCreating} style={{ background: 'var(--accent-blue)' }}>Create Project</Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}
