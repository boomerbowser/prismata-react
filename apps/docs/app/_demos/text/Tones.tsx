'use client';
/* Demo: Text steps, tones and weights. */
import { Stack, Text } from '@prismata/react';

export default function Tones() {
  return (
    <Stack gap="xs">
      <Text step="subheading">A subheading-step paragraph.</Text>
      <Text>Body text at Prismata’s leading.</Text>
      <Text tone="muted" step="caption">A muted caption.</Text>
      <Text weight="strong" tabular>Revenue 1,150,000</Text>
      <Text truncate style={{ maxInlineSize: 260 }}>A long line that is cut short with an ellipsis rather than wrapping.</Text>
    </Stack>
  );
}
