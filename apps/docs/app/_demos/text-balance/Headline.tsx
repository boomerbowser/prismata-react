'use client';
/* Demo: Balanced and pretty wrapping. */
import { Stack, TextBalance } from '@prismata/react';

export default function Headline() {
  return (
    <Stack gap="md" style={{ maxInlineSize: 360 }}>
      <TextBalance as="p">Design that keeps its depth in every palette, both modes and all reduced effects.</TextBalance>
      <TextBalance as="p" mode="pretty">A paragraph wrapped to avoid a single short word stranded on its last line.</TextBalance>
    </Stack>
  );
}
