'use client';
/* Demo: Rating, interactive and read-only. */
import { Rating, Stack } from '@prismata/react';

export default function Rate() {
  return (
    <Stack gap="md" align="start">
      <Rating label="Your rating" defaultValue={4} />
      <Rating label="Average rating" value={3.6} isReadOnly />
    </Stack>
  );
}
