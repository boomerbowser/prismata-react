'use client';
/* Demo: Plain, labelled and vertical dividers. */
import { Divider, Group, Stack, Text } from '@prismata/react';

export default function Kinds() {
  return (
    <Stack gap="md">
      <Text>Above a plain rule.</Text>
      <Divider />
      <Divider label="Or continue with" labelPosition="center" />
      <Group gap="md" align="center" wrap={false}>
        <Text>Drafts</Text>
        <Divider orientation="vertical" />
        <Text>Published</Text>
      </Group>
    </Stack>
  );
}
