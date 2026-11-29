'use client';
/* Demo: Popover with an arrow. */
import { Button, Popover, PopoverTrigger, Stack, Text } from '@prismata/react';

export default function Details() {
  return (
    <PopoverTrigger>
      <Button variant="quiet">Details</Button>
      <Popover label="Details" hasArrow>
        <Stack gap="xs">
          <Text weight="strong">Seven files, 2.4 MB</Text>
          <Text tone="muted">Last changed on Tuesday by Ada.</Text>
        </Stack>
      </Popover>
    </PopoverTrigger>
  );
}
