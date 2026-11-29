'use client';
/* Demo: Token field committed on Enter. */
import { TokenField } from '@prismata/react';

export default function Recipients() {
  return (
    <TokenField
      label="Recipients"
      description="Press Enter after each address."
      validate={(v) => (v.includes('@') ? null : 'Enter an email address.')}
      defaultValue={['ada@meridian.example']}
    />
  );
}
