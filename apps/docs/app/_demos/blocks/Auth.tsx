'use client';
/* Demo: AuthBlock, switching between its four modes. */
import { useState } from 'react';
import { AuthBlock } from '@prismata/react/blocks';

type Mode = 'sign-in' | 'register' | 'reset' | 'verify';

export default function Auth() {
  const [mode, setMode] = useState<Mode>('sign-in');
  return (
    <AuthBlock
      mode={mode}
      onModeChange={setMode}
      onSubmit={() => setMode(mode === 'register' ? 'verify' : mode)}
      brand="Northwind"
    />
  );
}
