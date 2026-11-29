'use client';
/* Demo: Tags input with a limit and validation. */
import { TagsInput } from '@prismata/react';

export default function Keywords() {
  return (
    <TagsInput
      label="Keywords"
      description="Press Enter or type a comma after each."
      defaultValue={['design', 'accessibility']}
      delimiters={['Enter', ',']}
      maxTags={5}
      validate={(v) => (v.length < 2 ? 'Use at least two characters.' : null)}
    />
  );
}
