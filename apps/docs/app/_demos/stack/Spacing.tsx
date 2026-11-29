'use client';
/* Demo: Stack with one spacing step between children. */
import { Button, Stack, Text, TextInput } from '@prismata/react';

export default function Spacing() {
  return (
    <Stack gap="md" align="start">
      <Text>Invite someone to this project.</Text>
      <TextInput label="Email" type="email" />
      <Button variant="primary">Send invite</Button>
    </Stack>
  );
}
