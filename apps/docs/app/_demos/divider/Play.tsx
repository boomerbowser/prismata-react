'use client';
/* Demo: one divider, for the page's live controls. */
import { Divider, Stack, Text } from '@prismata/react';

export default function Play() {
  return (
    <Stack gap="md">
      <Text>Sign in with your work account.</Text>
      <Divider label="Or continue with" labelPosition="center" />
      <Text>A link sent to your email.</Text>
    </Stack>
  );
}
