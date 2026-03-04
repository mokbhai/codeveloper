import { useState } from 'react';
import {
  Container,
  Stack,
  Select,
  Title,
  Group,
  Paper,
  Button,
  Modal,
  TextInput,
  Textarea,
  NumberInput,
  LoadingOverlay,
} from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useProjects } from '../hooks/useProjects';
import { KanbanBoard } from '../components/kanban/KanbanBoard';

export function Kanban() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState(5);

  const { projects, isLoading: isLoadingProjects } = useProjects();

  const projectOptions = projects.map((project) => ({
    value: project.id,
    label: project.name,
  }));

  const handleCreateTask = () => {
    // TODO: Implement task creation
    console.log('Create task:', {
      projectId: selectedProjectId,
      title: newTaskTitle,
      description: newTaskDescription,
      priority: newTaskPriority,
    });

    // Reset form and close modal
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskPriority(5);
    setIsCreateModalOpen(false);
  };

  return (
    <Container fluid px="xl" py="xl">
      <Stack gap="xl">
        {/* Header */}
        <Group justify="space-between">
          <Title order={2}>Kanban Board</Title>
          {selectedProjectId && (
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => setIsCreateModalOpen(true)}
            >
              New Task
            </Button>
          )}
        </Group>

        {/* Project Selector */}
        <Paper shadow="xs" p="md" radius="md" withBorder>
          <Stack gap="sm">
            <Select
              label="Select Project"
              placeholder="Choose a project to view its tasks"
              data={projectOptions}
              value={selectedProjectId}
              onChange={(value) => setSelectedProjectId(value)}
              searchable
              nothingFoundMessage="No projects found"
              disabled={isLoadingProjects}
            />
          </Stack>
        </Paper>

        {/* Kanban Board */}
        {selectedProjectId ? (
          <KanbanBoard projectId={selectedProjectId} />
        ) : (
          <Paper shadow="xs" p="xl" radius="md" withBorder>
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
              <Title order={3}>No Project Selected</Title>
              <div style={{ color: 'var(--mantine-color-dimmed)', marginTop: '1rem' }}>
                Please select a project from the dropdown above to view its Kanban board
              </div>
            </div>
          </Paper>
        )}

        {/* Create Task Modal */}
        <Modal
          opened={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Task"
          centered
        >
          <Stack gap="md">
            <TextInput
              label="Task Title"
              placeholder="Enter task title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.currentTarget.value)}
              required
              autoFocus
            />

            <Textarea
              label="Description"
              placeholder="Enter task description"
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.currentTarget.value)}
              minRows={3}
              maxRows={6}
            />

            <NumberInput
              label="Priority"
              description="Higher number = higher priority"
              value={newTaskPriority}
              onChange={(val) => setNewTaskPriority(val as number)}
              min={0}
              max={10}
              step={1}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="light" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTask} disabled={!newTaskTitle.trim()}>
                Create Task
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>

      <LoadingOverlay visible={isLoadingProjects} />
    </Container>
  );
}
