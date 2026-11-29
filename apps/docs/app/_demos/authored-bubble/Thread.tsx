'use client';
/* Demo: A short thread of authored bubbles. */
import { AuthoredBubble, Stack } from '@prismata/react';

export default function Thread() {
  return (
    <Stack gap="xs">
      <AuthoredBubble author="Grace" time="09:12">Is the report ready for the board?</AuthoredBubble>
      <AuthoredBubble author="You" time="09:14" own>Yes, sending it now.</AuthoredBubble>
      <AuthoredBubble author="You" time="09:14" own grouped delivery="failed" deliveryLabel="Not sent. Tap to retry.">report-q3.pdf</AuthoredBubble>
    </Stack>
  );
}
