import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Box, Flex, Text, Button, Group } from '@mantine/core';
import { IconAlertTriangle, IconRefresh, IconArrowLeft } from '@tabler/icons-react';

interface Props {
  children: ReactNode;
  /** Custom fallback component */
  fallback?: ReactNode;
  /** Called when an error is caught */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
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
 * - Offers recovery options via page reload or retry
 * - Supports custom fallback component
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

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error to console in development
    if (import.meta.env.DEV) {
      console.group('%c🚨 Error caught by ErrorBoundary', 'color: #ef4444; font-weight: bold; font-size: 14px;');
      console.error('Error:', error);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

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

  handleGoBack = (): void => {
    window.history.back();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Flex
          h="100vh"
          w="100%"
          direction="column"
          align="center"
          justify="center"
          style={{
            background: 'var(--bg-primary)',
            padding: '24px',
          }}
        >
          <Box
            style={{
              maxWidth: 520,
              width: '100%',
              textAlign: 'center',
            }}
          >
            {/* Error Icon */}
            <Box
              mb="xl"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.2) 100%)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                animation: 'pulse 2s ease-in-out infinite',
              }}
            >
              <IconAlertTriangle size={40} style={{ color: 'var(--accent-red)' }} />
            </Box>

            {/* Title */}
            <Text
              size="xl"
              fw={700}
              mb="xs"
              style={{
                letterSpacing: '-0.5px',
                color: 'var(--text-primary)',
              }}
            >
              Something went wrong
            </Text>

            {/* Description */}
            <Text
              size="sm"
              c="var(--text-secondary)"
              mb="xl"
              style={{ lineHeight: 1.6 }}
            >
              We apologize for the inconvenience. An unexpected error has occurred.
              Please try refreshing the page or contact support if the problem persists.
            </Text>

            {/* Error Details (Development Only) */}
            {import.meta.env.DEV && this.state.error && (
              <Box
                mb="xl"
                style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-default)',
                  overflow: 'hidden',
                  textAlign: 'left',
                }}
              >
                <Box
                  px="md"
                  py="xs"
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    background: 'var(--bg-hover)',
                  }}
                >
                  <Text size="xs" fw={600} c="var(--accent-red)" tt="uppercase">
                    Error Details (Development Only)
                  </Text>
                </Box>
                <Box
                  p="md"
                  style={{
                    maxHeight: 200,
                    overflow: 'auto',
                  }}
                >
                  <Text
                    size="xs"
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      color: 'var(--accent-red)',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {this.state.error.toString()}
                  </Text>
                  {this.state.errorInfo?.componentStack && (
                    <Text
                      size="xs"
                      mt="sm"
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        color: 'var(--text-tertiary)',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {this.state.errorInfo.componentStack}
                    </Text>
                  )}
                </Box>
              </Box>
            )}

            {/* Actions */}
            <Group justify="center" gap="sm">
              <Button
                variant="subtle"
                leftSection={<IconArrowLeft size={16} />}
                onClick={this.handleGoBack}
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
                Go Back
              </Button>
              <Button
                variant="light"
                onClick={this.handleReset}
                styles={{
                  root: {
                    background: 'transparent',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                    '&:hover': {
                      background: 'var(--bg-hover)',
                      borderColor: 'var(--border-strong)',
                    },
                  },
                }}
              >
                Try Again
              </Button>
              <Button
                variant="filled"
                leftSection={<IconRefresh size={16} />}
                onClick={this.handleReload}
                style={{
                  background: 'var(--gradient-primary)',
                  border: 'none',
                }}
              >
                Reload Page
              </Button>
            </Group>
          </Box>

          {/* Add pulse animation */}
          <style>
            {`
              @keyframes pulse {
                0%, 100% {
                  transform: scale(1);
                  opacity: 1;
                }
                50% {
                  transform: scale(1.05);
                  opacity: 0.8;
                }
              }
            `}
          </style>
        </Flex>
      );
    }

    return this.props.children;
  }
}
