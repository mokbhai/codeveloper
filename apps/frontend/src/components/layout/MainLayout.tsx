import { useState, useCallback, type ReactNode } from 'react';
import { Box, Flex } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  hideSidebar?: boolean;
}

const SIDEBAR_COLLAPSED_KEY = 'codeveloper-sidebar-collapsed';

function getStoredSidebarState(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
  return stored === 'true';
}

export function MainLayout({
  children,
  title,
  subtitle,
  showSearch = true,
  hideSidebar = false,
}: MainLayoutProps) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getStoredSidebarState);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const newValue = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(newValue));
      return newValue;
    });
  }, []);

  const handleOverlayClick = useCallback(() => {
    if (mobileSidebarOpen) {
      setMobileSidebarOpen(false);
    }
  }, [mobileSidebarOpen]);

  const effectiveMobileSidebarOpen = isMobile ? mobileSidebarOpen : false;
  const effectiveSidebarCollapsed = isMobile ? false : sidebarCollapsed;
  const effectiveSidebarLeft = isMobile
    ? (mobileSidebarOpen ? 0 : -280)
    : 0;

  return (
    <Flex h="100vh" w="100%" style={{ overflow: 'hidden' }}>
      {isMobile && effectiveMobileSidebarOpen && (
        <Box
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 100,
            animation: 'fadeIn 0.2s ease',
          }}
          onClick={handleOverlayClick}
        />
      )}

      {!hideSidebar && (
        <Box
          style={{
            position: isMobile ? 'fixed' : 'relative',
            left: effectiveSidebarLeft,
            zIndex: isMobile ? 200 : 1,
            transition: isMobile ? 'left 0.3s ease' : 'none',
            height: '100%',
          }}
        >
          <Sidebar collapsed={effectiveSidebarCollapsed} onToggle={handleToggleSidebar} />
        </Box>
      )}

      <Box
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: 'var(--bg-primary)',
        }}
      >
        <Navbar title={title} subtitle={subtitle} showSearch={showSearch} />

        <Box flex={1} style={{ overflow: 'auto', position: 'relative' }}>
          {children}
        </Box>
      </Box>
    </Flex>
  );
}

interface CenteredLayoutProps {
  children: ReactNode;
  maxWidth?: number | string;
}

export function CenteredLayout({ children, maxWidth = 480 }: CenteredLayoutProps) {
  return (
    <Flex
      h="100vh"
      w="100%"
      align="center"
      justify="center"
      style={{
        background: 'var(--bg-primary)',
        padding: '24px',
      }}
    >
      <Box
        style={{
          width: '100%',
          maxWidth,
        }}
      >
        {children}
      </Box>
    </Flex>
  );
}

interface FullWidthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function FullWidthLayout({ children, title, subtitle }: FullWidthLayoutProps) {
  return (
    <MainLayout hideSidebar title={title} subtitle={subtitle}>
      {children}
    </MainLayout>
  );
}
