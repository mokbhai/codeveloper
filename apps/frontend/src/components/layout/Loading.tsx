import { Box, Flex, Text, Skeleton } from '@mantine/core';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

export function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
  const spinnerSize = size === 'sm' ? 24 : size === 'md' ? 40 : 60;

  return (
    <Flex direction="column" align="center" justify="center" gap="md" py="xl">
      <Box
        style={{
          width: spinnerSize,
          height: spinnerSize,
          borderRadius: '50%',
          border: '3px solid var(--border-default)',
          borderTopColor: 'var(--accent-blue)',
          animation: 'spin 1s linear infinite',
        }}
      />
      {message && (
        <Text size="sm" c="var(--text-secondary)">
          {message}
        </Text>
      )}
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </Flex>
  );
}

interface PageLoaderProps {
  message?: string;
}

export function PageLoader({ message = 'Loading...' }: PageLoaderProps) {
  return (
    <Flex
      h="100%"
      direction="column"
      align="center"
      justify="center"
      style={{ background: 'var(--bg-primary)' }}
    >
      <LoadingSpinner size="lg" message={message} />
    </Flex>
  );
}

export function ContentLoader() {
  return (
    <Box p="lg">
      <Skeleton height={24} width="40%" mb="md" radius="md" />
      <Skeleton height={16} width="60%" mb="sm" radius="sm" />
      <Skeleton height={16} width="80%" mb="xl" radius="sm" />
      <Flex gap="md" wrap="wrap">
        <Skeleton height={120} width={200} radius="md" />
        <Skeleton height={120} width={200} radius="md" />
        <Skeleton height={120} width={200} radius="md" />
      </Flex>
    </Box>
  );
}

export function KanbanSkeleton() {
  return (
    <Flex h="100%" gap="md" p="lg" style={{ overflowX: 'auto' }}>
      {[1, 2, 3, 4].map((column) => (
        <Box
          key={column}
          style={{
            minWidth: 280,
            maxWidth: 320,
            flex: 1,
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
          }}
        >
          <Skeleton height={24} width="60%" mb="md" radius="md" />
          <Flex direction="column" gap="sm">
            {[1, 2, 3].map((card) => (
              <Box
                key={card}
                style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                }}
              >
                <Skeleton height={16} mb="xs" radius="sm" />
                <Skeleton height={12} width="70%" mb="sm" radius="sm" />
                <Flex justify="space-between" align="center">
                  <Skeleton height={20} width={60} radius="xl" />
                  <Skeleton height={20} width={20} radius="xl" />
                </Flex>
              </Box>
            ))}
          </Flex>
        </Box>
      ))}
    </Flex>
  );
}

export function TaskCardSkeleton() {
  return (
    <Box
      style={{
        background: 'var(--bg-tertiary)',
        borderRadius: 'var(--radius-md)',
        padding: '12px',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <Skeleton height={16} mb="xs" radius="sm" />
      <Skeleton height={12} width="70%" mb="sm" radius="sm" />
      <Flex justify="space-between" align="center">
        <Skeleton height={20} width={60} radius="xl" />
        <Skeleton height={20} width={20} radius="xl" />
      </Flex>
    </Box>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i}>
          <Skeleton height={16} radius="sm" />
        </td>
      ))}
    </tr>
  );
}

export function NavbarSkeleton() {
  return (
    <Flex
      h={56}
      px="lg"
      align="center"
      justify="space-between"
      style={{
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-secondary)',
      }}
    >
      <Skeleton height={24} width={150} radius="md" />
      <Flex gap="sm">
        <Skeleton height={32} width={180} radius="md" />
        <Skeleton height={32} width={32} radius="md" />
        <Skeleton height={32} width={32} radius="md" />
      </Flex>
    </Flex>
  );
}

export function SidebarSkeleton() {
  return (
    <Box
      style={{
        width: 240,
        height: '100%',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-subtle)',
        padding: '16px',
      }}
    >
      <Flex align="center" gap="sm" mb="xl">
        <Skeleton height={36} width={36} radius="md" />
        <Skeleton height={20} width={100} radius="sm" />
      </Flex>
      <Flex direction="column" gap="xs">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={40} radius="md" />
        ))}
      </Flex>
    </Box>
  );
}
