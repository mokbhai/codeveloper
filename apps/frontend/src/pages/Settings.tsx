import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  Flex,
  Group,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { apiClient } from '../lib/api';

interface ApiKeyRecord {
  id: string;
  name: string;
  provider: string;
  endpoint: string | null;
  isDefault: boolean;
  isActive: boolean;
}

export function Settings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('anthropic');
  const [key, setKey] = useState('');
  const [endpoint, setEndpoint] = useState('');

  const { data: apiKeys = [], isLoading } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => apiClient.getApiKeys() as Promise<ApiKeyRecord[]>,
  });

  const createApiKey = useMutation({
    mutationFn: () =>
      apiClient.createApiKey({
        name: name.trim(),
        provider,
        key: key.trim(),
        endpoint: endpoint.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
      notifications.show({ title: 'Saved', message: 'API key added.', color: 'green' });
      setName('');
      setKey('');
      setEndpoint('');
    },
    onError: (error) => {
      notifications.show({
        title: 'Failed to save API key',
        message: error instanceof Error ? error.message : 'Please try again.',
        color: 'red',
      });
    },
  });

  const deleteApiKey = useMutation({
    mutationFn: (id: string) => apiClient.deleteApiKey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
      notifications.show({ title: 'Deleted', message: 'API key removed.', color: 'green' });
    },
    onError: (error) => {
      notifications.show({
        title: 'Failed to delete API key',
        message: error instanceof Error ? error.message : 'Please try again.',
        color: 'red',
      });
    },
  });

  const handleCreate = () => {
    if (!name.trim() || !key.trim()) {
      notifications.show({
        title: 'Missing fields',
        message: 'Name and key are required.',
        color: 'yellow',
      });
      return;
    }

    createApiKey.mutate();
  };

  return (
    <Box h="100vh" p="lg" style={{ background: 'var(--bg-primary)', overflow: 'auto' }}>
      <Flex justify="space-between" align="center" mb="lg">
        <Text size="xl" fw={700}>Settings</Text>
        <Button variant="light" onClick={() => navigate('/kanban')}>Back to Kanban</Button>
      </Flex>

      <Stack gap="lg">
        <Card withBorder>
          <Text fw={600} mb="sm">Add API Key</Text>
          <Stack gap="sm">
            <TextInput label="Name" value={name} onChange={(e) => setName(e.currentTarget.value)} />
            <Select
              label="Provider"
              data={[
                { value: 'anthropic', label: 'Anthropic' },
                { value: 'openai', label: 'OpenAI' },
                { value: 'custom', label: 'Custom' },
              ]}
              value={provider}
              onChange={(value) => setProvider(value || 'anthropic')}
            />
            <TextInput label="API Key" value={key} onChange={(e) => setKey(e.currentTarget.value)} />
            <TextInput label="Endpoint (optional)" value={endpoint} onChange={(e) => setEndpoint(e.currentTarget.value)} />
            <Group justify="flex-end">
              <Button onClick={handleCreate} loading={createApiKey.isPending}>Save API Key</Button>
            </Group>
          </Stack>
        </Card>

        <Card withBorder>
          <Text fw={600} mb="sm">Configured API Keys</Text>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Provider</Table.Th>
                <Table.Th>Endpoint</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {!isLoading && apiKeys.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" size="sm">No API keys configured yet.</Text>
                  </Table.Td>
                </Table.Tr>
              )}
              {apiKeys.map((item) => (
                <Table.Tr key={item.id}>
                  <Table.Td>{item.name}</Table.Td>
                  <Table.Td>{item.provider}</Table.Td>
                  <Table.Td>{item.endpoint || '-'}</Table.Td>
                  <Table.Td>{item.isDefault ? 'Default' : item.isActive ? 'Active' : 'Inactive'}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Button size="xs" color="red" variant="light" onClick={() => deleteApiKey.mutate(item.id)}>
                        Delete
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      </Stack>
    </Box>
  );
}
