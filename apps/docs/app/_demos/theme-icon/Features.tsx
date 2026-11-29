'use client';
/* Demo: Theme icons beside text. */
import { Group, Stack, Text, ThemeIcon } from '@prismata/react';

const icon = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function Features() {
  return (
    <Stack gap="md">
      <Group gap="sm" align="center"><ThemeIcon>{icon('M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z')}</ThemeIcon><Text>Encrypted at rest</Text></Group>
      <Group gap="sm" align="center"><ThemeIcon variant="secondary" shape="circle">{icon('M4 12l5 5L20 6')}</ThemeIcon><Text>Checked daily</Text></Group>
      <Group gap="sm" align="center"><ThemeIcon variant="surface">{icon('M12 7v5l3 3M12 3a9 9 0 100 18 9 9 0 000-18z')}</ThemeIcon><Text>Kept for 90 days</Text></Group>
    </Stack>
  );
}
