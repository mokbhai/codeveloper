import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

// Import i18n configuration (must be imported before components that use translations)
import './i18n';

import { Kanban } from './pages/Kanban';
import { Settings } from './pages/Settings';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ThemeProvider } from './services/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <MantineProvider defaultColorScheme="light">
          <ThemeProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Kanban />} />
                <Route path="/kanban" element={<Kanban />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
              <Notifications position="top-right" />
            </BrowserRouter>
          </ThemeProvider>
        </MantineProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
