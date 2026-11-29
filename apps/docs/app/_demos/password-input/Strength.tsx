'use client';
/* Demo: Password input with a reveal toggle and strength. */
import { useState } from 'react';
import { PasswordInput } from '@prismata/react';

const rate = (p: string) =>
  p.length >= 14 ? { score: 1, label: 'Strong' } : p.length >= 9 ? { score: 0.6, label: 'Fair' } : { score: 0.25, label: 'Weak' };

export default function Strength() {
  const [value, setValue] = useState('');
  return (
    <PasswordInput
      label="New password"
      description="At least 9 characters."
      value={value}
      onChange={setValue}
      {...(value ? { strength: rate(value) } : {})}
    />
  );
}
