'use client';
/* Demo: Review. */
import { Rating, Review, Stack, Title } from '@prismata/react';

export default function Customer() {
  return (
    <Stack gap="md">
      <Title level={2}>Reviews</Title>
      <Review rating={<Rating label="Rating" value={5} isReadOnly />} title="Better than the photos" author="Grace" date="12 November 2026" dateTime="2026-11-12" collapsible>
        The print is sharp, the frame is solid oak, and it arrived well packed. I ordered a second one for the office the same week.
      </Review>
    </Stack>
  );
}
