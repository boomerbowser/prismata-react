'use client';
/* Demo: Toasts from a provider. They are fixed to the viewport. */
import { Button, Group, ToastProvider, useToasts } from '@prismata/react';

function Actions() {
  const toasts = useToasts();
  return (
    <Group gap="sm">
      <Button onPress={() => toasts.show({ status: 'success', title: 'Draft saved' })}>Save draft</Button>
      <Button onPress={() => toasts.show({ status: 'info', title: 'Report archived', action: <Button variant="quiet">Undo</Button> })}>
        Archive
      </Button>
    </Group>
  );
}

export default function Saved() {
  return (
    <ToastProvider>
      <Actions />
    </ToastProvider>
  );
}
