'use client';
/* Demo: Hover card on a name. */
import { Anchor, HoverCard, Stack, Text } from '@prismata/react';

export default function Profile() {
  return (
    <HoverCard label="Ada Lovelace" trigger={<Anchor href="#ada">Ada Lovelace</Anchor>}>
      <Stack gap="xs">
        <Text weight="strong">Ada Lovelace</Text>
        <Text tone="muted">Design systems, London. Reviews every component.</Text>
      </Stack>
    </HoverCard>
  );
}
