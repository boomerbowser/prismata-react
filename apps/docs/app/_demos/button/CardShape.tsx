'use client';
/* Demo: the card-shaped button, Prismata's one documented exception to pills. */
import { Button, Group, Stack } from '@prismata/react';

export default function CardShape() {
  return (
    <Group gap="sm" align="center" wrap>
      <Button shape="card">
        <Stack as="span" gap="2xs" align="start">
          <strong>Start from a template</strong>
          <span>Twelve layouts, every one editable</span>
        </Stack>
      </Button>
      <Button shape="card">
        <Stack as="span" gap="2xs" align="start">
          <strong>Start blank</strong>
          <span>An empty canvas</span>
        </Stack>
      </Button>
    </Group>
  );
}
