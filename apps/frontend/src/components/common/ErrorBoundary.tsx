import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button, Container, Paper, Text, Title, Group } from '@mantine/core';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary Component
 *
 * Catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI instead of the
 * component tree that crashed.
 *
 * Features:
 * - Catches errors during rendering, in lifecycle methods, and in constructors
 * - Displays user-friendly error message
 * - Provides error details in development mode
 * - Offers recovery option via page reload
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Log the error to an error reporting service in production
    // TODO: Integrate with error reporting service (e.g., Sentry)
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Container size="sm" py="xl">
          <Paper shadow="sm" p="xl" withBorder>
            <Title order={2} c="red">
              Something went wrong
            </Title>
            <Text mt="sm" c="dimmed">
              We apologize for the inconvenience. An unexpected error has occurred.
            </Text>

            {import.meta.env.DEV && this.state.error && (
              <>
                <Text mt="md" fw={500}>
                  Error Details:
                </Text>
                <Text
                  component="pre"
                  mt="xs"
                  p="sm"
                  style={{
                    backgroundColor: 'var(--mantine-color-gray-0)',
                    borderRadius: '4px',
                    fontSize: '12px',
                    overflow: 'auto',
                  }}
                >
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </Text>
              </>
            )}

            <Group mt="xl">
              <Button onClick={this.handleReload} variant="filled">
                Reload Page
              </Button>
              <Button onClick={this.handleReset} variant="light">
                Try Again
              </Button>
            </Group>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}
