import { Modal, Button, Group, Text, Stack } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { ReactNode } from 'react';

export interface ConfirmModalRef {
  confirm: () => Promise<boolean>;
}

interface ConfirmModalProps {
  title?: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: string;
  onConfirm: () => void | Promise<void>;
  trigger: (open: () => void) => ReactNode;
}

export function ConfirmModal({
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmColor = 'red',
  onConfirm,
  trigger,
}: ConfirmModalProps) {
  const [opened, { open, close }] = useDisclosure(false);

  const handleConfirm = async () => {
    try {
      await onConfirm();
      close();
    } catch (error) {
      // Let parent handle the error
      throw error;
    }
  };

  return (
    <>
      {trigger(open)}
      <Modal
        opened={opened}
        onClose={close}
        title={title}
        centered
        styles={{
          title: {
            fontWeight: 600,
            fontSize: '1.1rem',
          },
        }}
      >
        <Stack>
          <Text size="sm" c="dimmed">
            {message}
          </Text>
          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={close}>
              {cancelLabel}
            </Button>
            <Button color={confirmColor} onClick={handleConfirm}>
              {confirmLabel}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

/**
 * Hook-based confirmation for imperative usage
 */
export function useConfirmModal() {
  const [opened, { open, close }] = useDisclosure(false);
  let resolveRef: ((value: boolean) => void) | null = null;

  const confirm = (): Promise<boolean> => {
    open();
    return new Promise((resolve) => {
      resolveRef = resolve;
    });
  };

  const handleConfirm = () => {
    resolveRef?.(true);
    close();
  };

  const handleCancel = () => {
    resolveRef?.(false);
    close();
  };

  return {
    confirm,
    modalProps: {
      opened,
      onClose: handleCancel,
      onConfirm: handleConfirm,
    },
  };
}
