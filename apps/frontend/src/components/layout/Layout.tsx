import { Outlet } from 'react-router-dom';
import { Container, AppShell } from '@mantine/core';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm' }}
      padding="md"
    >
      <Header />
      <Sidebar />
      <AppShell.Main>
        <Container size="xl">
          <Outlet />
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
