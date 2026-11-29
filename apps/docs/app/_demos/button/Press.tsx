'use client';
/* Motion specimen: Button press, played on /components/button. */
import { Button, Group } from '@prismata/react';

export default function Press() {
  return (
    <Group gap="sm" align="center">
      <Button variant="primary">Press me</Button>
      <Button>Or me</Button>
    </Group>
  );
}
