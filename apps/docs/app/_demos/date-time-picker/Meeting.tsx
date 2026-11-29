'use client';
/* Demo: Date and time in one field. It is rendered on the client only, because
   a 12-hour time field rendered on the server does not hydrate yet (R-38). */
import { DateTimePicker, NoSsr, SkeletonBox } from '@prismata/react';

export default function Meeting() {
  return (
    <NoSsr fallback={<SkeletonBox shape="block" height="72px" />}>
      <DateTimePicker label="Meeting starts" />
    </NoSsr>
  );
}
