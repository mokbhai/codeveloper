import { useState, useRef } from 'react';
import {
  Box,
  Flex,
  Text,
  UnstyledButton,
  Menu,
  Avatar,
  ActionIcon,
  Tooltip,
  Badge,
} from '@mantine/core';
import {
  IconSun,
  IconMoon,
  IconSettings,
  IconLogout,
  IconUser,
  IconBell,
  IconSearch,
  IconHelp,
  IconApi,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../services/theme';

interface NavbarProps {
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
}

export function Navbar({ title, subtitle, showSearch = true }: NavbarProps) {
  const navigate = useNavigate();
  const { colorScheme, toggleColorScheme } = useTheme();
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchRef.current?.value) {
      // Handle search - could trigger global search
      console.log('Search:', searchRef.current.value);
    }
  };

  return (
    <Box
      component="header"
      px="lg"
      py="sm"
      style={{
        height: 56,
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Flex justify="space-between" align="center" style={{ width: '100%' }}>
        {/* Left: Title & Breadcrumb */}
        <Flex align="center" gap="md">
          {title && (
            <>
              <Text size="lg" fw={600} style={{ letterSpacing: '-0.3px' }}>
                {title}
              </Text>
              {subtitle && (
                <>
                  <Text c="var(--text-tertiary)">/</Text>
                  <Text size="sm" c="var(--text-secondary)">
                    {subtitle}
                  </Text>
                </>
              )}
            </>
          )}
        </Flex>

        {/* Right: Actions */}
        <Flex align="center" gap="xs">
          {/* Search */}
          {showSearch && (
            <Box
              style={{
                position: 'relative',
                marginRight: '8px',
              }}
            >
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: searchFocused ? 'var(--bg-tertiary)' : 'transparent',
                  border: searchFocused ? '1px solid var(--accent-blue)' : '1px solid var(--border-default)',
                  transition: 'all 0.2s ease',
                  cursor: 'text',
                }}
                onClick={() => searchRef.current?.focus()}
              >
                <IconSearch size={16} style={{ color: 'var(--text-tertiary)' }} />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search tasks..."
                  onKeyDown={handleSearchKeyDown}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    width: 140,
                  }}
                />
                <Text size="xs" c="var(--text-muted)" style={{ opacity: 0.7 }}>
                  ⌘K
                </Text>
              </Box>
            </Box>
          )}

          {/* Theme Toggle */}
          <Tooltip
            label={colorScheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            position="bottom"
          >
            <ActionIcon
              variant="subtle"
              size="md"
              onClick={toggleColorScheme}
              styles={{
                root: {
                  color: 'var(--text-secondary)',
                  '&:hover': {
                    background: 'var(--bg-hover)',
                    color: 'var(--text-primary)',
                  },
                },
              }}
            >
              {colorScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
            </ActionIcon>
          </Tooltip>

          {/* Notifications */}
          <Menu position="bottom-end" shadow="md" width={320}>
            <Menu.Target>
              <Box style={{ position: 'relative' }}>
                <ActionIcon
                  variant="subtle"
                  size="md"
                  styles={{
                    root: {
                      color: 'var(--text-secondary)',
                      '&:hover': {
                        background: 'var(--bg-hover)',
                        color: 'var(--text-primary)',
                      },
                    },
                  }}
                >
                  <IconBell size={18} />
                </ActionIcon>
                <Badge
                  size="xs"
                  color="red"
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    minWidth: 16,
                    height: 16,
                    padding: '0 4px',
                    borderRadius: 8,
                  }}
                >
                  3
                </Badge>
              </Box>
            </Menu.Target>
            <Menu.Dropdown
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
              }}
            >
              <Menu.Label style={{ color: 'var(--text-secondary)' }}>Notifications</Menu.Label>
              <Menu.Item
                style={{
                  color: 'var(--text-primary)',
                  '&:hover': { background: 'var(--bg-hover)' },
                }}
              >
                <Flex direction="column" gap="xs">
                  <Text size="sm" fw={500}>Task #42 completed</Text>
                  <Text size="xs" c="var(--text-tertiary)">2 minutes ago</Text>
                </Flex>
              </Menu.Item>
              <Menu.Item style={{ color: 'var(--text-primary)' }}>
                <Flex direction="column" gap="xs">
                  <Text size="sm" fw={500}>New agent started</Text>
                  <Text size="xs" c="var(--text-tertiary)">15 minutes ago</Text>
                </Flex>
              </Menu.Item>
              <Menu.Item style={{ color: 'var(--text-primary)' }}>
                <Flex direction="column" gap="xs">
                  <Text size="sm" fw={500}>Build successful</Text>
                  <Text size="xs" c="var(--text-tertiary)">1 hour ago</Text>
                </Flex>
              </Menu.Item>
              <Menu.Divider style={{ borderColor: 'var(--border-subtle)' }} />
              <Menu.Item
                style={{ color: 'var(--accent-blue)', textAlign: 'center' }}
              >
                View all notifications
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>

          {/* User Menu */}
          <Menu position="bottom-end" shadow="md" width={200}>
            <Menu.Target>
              <UnstyledButton
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-md)',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <Avatar
                  size="sm"
                  radius="xl"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <Text size="xs" fw={600} c="white">CD</Text>
                </Avatar>
                <Text size="sm" c="var(--text-secondary)" style={{ display: 'none' }}>
                  Developer
                </Text>
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
              }}
            >
              <Box px="sm" py="xs">
                <Text size="sm" fw={600}>CoDeveloper</Text>
                <Text size="xs" c="var(--text-tertiary)">developer@codeveloper.dev</Text>
              </Box>
              <Menu.Divider style={{ borderColor: 'var(--border-subtle)' }} />
              <Menu.Item
                leftSection={<IconUser size={16} style={{ color: 'var(--text-tertiary)' }} />}
                style={{ color: 'var(--text-primary)' }}
              >
                Profile
              </Menu.Item>
              <Menu.Item
                leftSection={<IconApi size={16} style={{ color: 'var(--text-tertiary)' }} />}
                onClick={() => navigate('/settings?tab=api-keys')}
                style={{ color: 'var(--text-primary)' }}
              >
                API Keys
              </Menu.Item>
              <Menu.Item
                leftSection={<IconSettings size={16} style={{ color: 'var(--text-tertiary)' }} />}
                onClick={() => navigate('/settings')}
                style={{ color: 'var(--text-primary)' }}
              >
                Settings
              </Menu.Item>
              <Menu.Item
                leftSection={<IconHelp size={16} style={{ color: 'var(--text-tertiary)' }} />}
                style={{ color: 'var(--text-primary)' }}
              >
                Help & Support
              </Menu.Item>
              <Menu.Divider style={{ borderColor: 'var(--border-subtle)' }} />
              <Menu.Item
                leftSection={<IconLogout size={16} style={{ color: 'var(--accent-red)' }} />}
                style={{ color: 'var(--accent-red)' }}
              >
                Sign Out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  );
}
