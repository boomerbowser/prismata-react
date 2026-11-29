'use client';
/* Demo: Multi select with a limit. */
import { MultiSelect } from '@prismata/react';

export default function Tags() {
  return (
    <MultiSelect
      label="Labels"
      maxSelected={3}
      defaultValue={['bug', 'design']}
      options={['bug', 'design', 'docs', 'performance', 'security', 'question'].map((v) => ({ value: v, label: v }))}
    />
  );
}
