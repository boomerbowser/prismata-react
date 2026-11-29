'use client';
/* Demo: Coupon input that applies and removes a code. */
import { useState } from 'react';
import { CouponInput } from '@prismata/react';

export default function Code() {
  const [value, setValue] = useState('');
  const [applied, setApplied] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  return (
    <CouponInput
      value={value}
      onValueChange={(v) => { setValue(v); setError(undefined); }}
      onApply={(code) => (code.toUpperCase() === 'SPRING' ? (setApplied('SPRING'), setValue('')) : setError('That code has expired.'))}
      {...(applied ? { applied, onRemove: () => setApplied(undefined) } : {})}
      {...(error ? { error } : {})}
    />
  );
}
