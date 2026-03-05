import { useState, useCallback } from 'react';
import {
  Box,
  Flex,
  Text,
  UnstyledButton,
  Tooltip,
  Collapse,
} from '@mantine/core';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  IconLayoutKanban,
  IconSettings,
  IconChevronLeft,
  IconChevronRight,
  IconFolder,
  IconCode,
  IconApi,
  IconHistory,
} from '@tabler/icons-react';
import { useProjects } from '../../hooks/useProjects';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { id: 'kanban', label: 'Kanban Board', icon: <IconLayoutKanban size={20} />, path: '/kanban' },
  { id: 'tasks', label: 'Tasks', icon: <IconCode size={20} />, path: '/tasks' },
  { id: 'history', label: 'History', icon: <IconHistory size={20} />, path: '/history' },
];

const bottomNavItems: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: <IconSettings size={20} />, path: '/settings' },
  { id: 'api-keys', label: 'API Keys', icon: <IconApi size={20} />, path: '/settings?tab=api-keys' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const { projects } = useProjects();

  const handleNavClick = useCallback(
    (path: string) => {
      navigate(path);
    },
    [navigate]
  );

  const isActive = (path: string) => {
    if (path === '/kanban' && location.pathname === '/') return true;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const renderNavItem = (item: NavItem) => {
    const active = isActive(item.path);

    return (
      <Tooltip
        key={item.id}
        label={item.label}
        position="right"
        withArrow
        disabled={!collapsed}
        styles={{
          tooltip: {
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-default)',
            color: 'var(--text-primary)',
          },
        }}
      >
        <UnstyledButton
          onClick={() => handleNavClick(item.path)}
          style={{
            width: '100%',
            padding: collapsed ? '12px' : '10px 14px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: collapsed ? 0 : '12px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: active ? 'var(--gradient-subtle)' : 'transparent',
            border: active ? '1px solid var(--accent-blue)' : '1px solid transparent',
            color: active ? 'var(--accent-blue)' : 'var(--text-secondary)',
            transition: 'all 0.2s ease',
            marginBottom: '4px',
          }}
          onMouseEnter={(e) => {
            if (!active) {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (!active) {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
        >
          <Box style={{ flexShrink: 0 }}>{item.icon}</Box>
          {!collapsed && (
            <Flex align="center" justify="space-between" style={{ flex: 1 }}>
              <Text size="sm" fw={500}>
                {item.label}
              </Text>
              {item.badge !== undefined && item.badge > 0 && (
                <Box
                  style={{
                    background: 'var(--accent-blue)',
                    borderRadius: '10px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'white',
                  }}
                >
                  {item.badge}
                </Box>
              )}
            </Flex>
          )}
        </UnstyledButton>
      </Tooltip>
    );
  };

  return (
    <Box
      style={{
        width: collapsed ? 64 : 240,
        height: '100%',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Logo Section */}
      <Flex
        align="center"
        justify={collapsed ? 'center' : 'space-between'}
        px={collapsed ? 0 : 'lg'}
        py="md"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          minHeight: 64,
        }}
      >
        {!collapsed && (
          <Flex align="center" gap="sm">
            <Box
              style={{
                background: 'var(--gradient-primary)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 10px',
                boxShadow: 'var(--shadow-glow)',
              }}
            >
              <IconCode size={18} color="white" />
            </Box>
            <Text size="sm" fw={700} style={{ letterSpacing: '-0.5px' }}>
              CoDeveloper
            </Text>
          </Flex>
        )}
        {collapsed && (
          <Box
            style={{
              background: 'var(--gradient-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 10px',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <IconCode size={18} color="white" />
          </Box>
        )}
      </Flex>

      {/* Main Navigation */}
      <Box flex={1} px="sm" py="md" style={{ overflowY: 'auto' }}>
        {/* Primary Nav */}
        <Box mb="md">
          {!collapsed && (
            <Text
              size="xs"
              fw={600}
              c="var(--text-tertiary)"
              tt="uppercase"
              mb="xs"
              px="xs"
            >
              Navigation
            </Text>
          )}
          {mainNavItems.map(renderNavItem)}
        </Box>

        {/* Projects Section */}
        {!collapsed && projects.length > 0 && (
          <Box mb="md">
            <UnstyledButton
              onClick={() => setProjectsExpanded(!projectsExpanded)}
              style={{
                width: '100%',
                padding: '6px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'xs',
              }}
            >
              <Text
                size="xs"
                fw={600}
                c="var(--text-tertiary)"
                tt="uppercase"
              >
                Projects
              </Text>
              <Box style={{ transform: projectsExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s' }}>
                <IconChevronRight size={14} style={{ color: 'var(--text-tertiary)' }} />
              </Box>
            </UnstyledButton>
            <Collapse in={projectsExpanded}>
              {projects.slice(0, 5).map((project) => (
                <Tooltip
                  key={project.id}
                  label={project.name}
                  position="right"
                  withArrow
                  styles={{
                    tooltip: {
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-default)',
                      color: 'var(--text-primary)',
                    },
                  }}
                >
                  <UnstyledButton
                    onClick={() => navigate(`/kanban?project=${project.id}`)}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      color: 'var(--text-secondary)',
                      transition: 'all 0.2s ease',
                      marginBottom: '2px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--bg-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                  >
                    <IconFolder size={16} />
                    <Text size="xs" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {project.name}
                    </Text>
                  </UnstyledButton>
                </Tooltip>
              ))}
            </Collapse>
          </Box>
        )}
      </Box>

      {/* Bottom Navigation */}
      <Box px="sm" py="md" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        {bottomNavItems.map(renderNavItem)}
      </Box>

      {/* Collapse Toggle */}
      <UnstyledButton
        onClick={onToggle}
        style={{
          position: 'absolute',
          top: '50%',
          right: -12,
          transform: 'translateY(-50%)',
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          zIndex: 10,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--accent-blue)';
          e.currentTarget.style.color = 'white';
          e.currentTarget.style.borderColor = 'var(--accent-blue)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--bg-elevated)';
          e.currentTarget.style.color = 'var(--text-secondary)';
          e.currentTarget.style.borderColor = 'var(--border-default)';
        }}
      >
        {collapsed ? <IconChevronRight size={14} /> : <IconChevronLeft size={14} />}
      </UnstyledButton>
    </Box>
  );
}
