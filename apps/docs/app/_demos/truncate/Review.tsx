'use client';
/* Demo: Truncate to three lines. */
import { Truncate } from '@prismata/react';

export default function Review() {
  return (
    <Truncate lines={3} style={{ maxInlineSize: 420 }}>
      We moved our whole reporting to it in a week. The components look the same in every product we build, the
      dark mode needed no work, and the forms read errors out properly. The one thing we had to learn was that a
      Resin surface never contains another Resin surface; once we had, the screens stopped looking cluttered.
    </Truncate>
  );
}
