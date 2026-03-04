import { NavLink } from '@mantine/core';
import { IconKanban, IconFolder, IconSettings } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Sidebar() {
  const { t } = useTranslation();
  const location = useLocation();

  const links = [
    { to: '/', label: t('nav.kanban'), icon: IconKanban },
    { to: '/projects', label: t('nav.projects'), icon: IconFolder },
    { to: '/settings', label: t('nav.settings'), icon: IconSettings },
  ];

  return (
    <AppShell.Navbar p="md">
      {links.map((link) => (
        <NavLink
          key={link.to}
          component={Link}
          to={link.to}
          label={link.label}
          leftSection={<link.icon size={18} />}
          active={location.pathname === link.to}
          mb="xs"
        />
      ))}
    </AppShell.Navbar>
  );
}
