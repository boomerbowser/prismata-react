'use client';
/* Demo: Title levels and steps. */
import { Stack, Title } from '@prismata/react';

export default function Levels() {
  return (
    <Stack gap="sm">
      <Title level={2}>A level 2 heading at its own step</Title>
      <Title level={3}>A level 3 heading</Title>
      <Title level={3} step="subheading">A level 3 heading set smaller</Title>
    </Stack>
  );
}
