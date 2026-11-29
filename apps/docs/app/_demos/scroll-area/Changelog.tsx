'use client';
/* Demo: Scroll area with edge fades. */
import { ScrollArea, Stack, Text } from '@prismata/react';

const entries = Array.from({ length: 14 }, (_, i) => `Release ${14 - i}: fixes and small improvements.`);

export default function Changelog() {
  return (
    <ScrollArea style={{ blockSize: 220 }} tabIndex={0} role="region" aria-label="Changelog">
      <Stack gap="sm">
        {entries.map((e) => <Text key={e}>{e}</Text>)}
      </Stack>
    </ScrollArea>
  );
}
