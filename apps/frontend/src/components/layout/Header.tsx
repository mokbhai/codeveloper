import { Group, Title, ActionIcon, Select } from '@mantine/core';
import { IconSettings, IconCode } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useProjects } from '@/hooks/useProjects';
import { Link } from 'react-router-dom';

export function Header() {
  const { t } = useTranslation();
  const { data: projects } = useProjects();

  return (
    <AppShell.Header>
      <Group h="100%" px="md" justify="space-between">
        <Group>
          <IconCode size={28} />
          <Title order={3}>CoDeveloper</Title>
        </Group>

        <Group>
          <Select
            placeholder={t('projects.select') || 'Select Project'}
            data={projects?.map((p) => ({ value: p.id, label: p.name })) || []}
            w={200}
          />

          <ActionIcon component={Link} to="/settings" variant="subtle">
            <IconSettings size={20} />
          </ActionIcon>
        </Group>
      </Group>
    </AppShell.Header>
  );
}
