/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import { useMantineColorScheme } from '@mantine/core';

/**
 * Theme context type definition
 */
interface ThemeContextType {
  /** Current color scheme */
  colorScheme: 'light' | 'dark';
  /** Toggle between light and dark mode */
  toggleColorScheme: () => void;
  /** Set specific color scheme */
  setColorScheme: (scheme: 'light' | 'dark') => void;
  /** Whether theme is currently being loaded */
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_STORAGE_KEY = 'codeveloper-theme';

/**
 * Get initial theme from localStorage or system preference
 */
function getInitialTheme(): 'light' | 'dark' {
  // Check localStorage first
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }

    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  }

  return 'dark'; // Default to dark
}

interface ThemeProviderProps {
  children: ReactNode;
  /** Default color scheme (overrides system preference) */
  defaultColorScheme?: 'light' | 'dark';
}

/**
 * Theme Provider Component
 *
 * Provides theme context with dark/light mode toggle functionality.
 * Persists theme choice to localStorage and respects system preference.
 */
export function ThemeProvider({ children, defaultColorScheme }: ThemeProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const initialSyncDone = useRef(false);

  // Use Mantine's color scheme hook for actual theme switching
  const { colorScheme, setColorScheme: setMantineColorScheme } = useMantineColorScheme();

  // Sync our preference with Mantine on mount
  useEffect(() => {
    if (initialSyncDone.current) return;
    initialSyncDone.current = true;

    const theme = defaultColorScheme ?? getInitialTheme();
    setMantineColorScheme(theme);

    // Use requestAnimationFrame to defer the loading state update
    requestAnimationFrame(() => {
      setIsLoading(false);
    });
  }, [defaultColorScheme, setMantineColorScheme]);

  // Listen for system preference changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if user hasn't set a preference
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (!stored) {
        const newScheme = e.matches ? 'dark' : 'light';
        setMantineColorScheme(newScheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [setMantineColorScheme]);

  const setColorScheme = useCallback(
    (scheme: 'light' | 'dark') => {
      setMantineColorScheme(scheme);
      localStorage.setItem(THEME_STORAGE_KEY, scheme);
    },
    [setMantineColorScheme]
  );

  const toggleColorScheme = useCallback(() => {
    const newScheme = colorScheme === 'dark' ? 'light' : 'dark';
    setColorScheme(newScheme);
  }, [colorScheme, setColorScheme]);

  const value: ThemeContextType = {
    colorScheme: colorScheme === 'auto' ? 'dark' : colorScheme,
    toggleColorScheme,
    setColorScheme,
    isLoading,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to access theme context
 *
 * @throws Error if used outside ThemeProvider
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { ThemeContext };
