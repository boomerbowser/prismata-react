'use client';
/* Demo: Command palette, opened from a button. */
import { useState } from 'react';
import { Button, CommandPalette } from '@prismata/react';

export default function Commands() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('nothing yet');
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open commands ({last})</Button>
      <CommandPalette
        isOpen={open}
        onOpenChange={setOpen}
        onAction={(id) => { setLast(String(id)); setOpen(false); }}
        commands={[
          { id: 'new-report', label: 'New report', section: 'Create', shortcut: '⌘N' },
          { id: 'new-team', label: 'New team', section: 'Create' },
          { id: 'go-settings', label: 'Settings', section: 'Go to' },
          { id: 'go-billing', label: 'Billing', section: 'Go to', isDisabled: true },
        ]}
      />
    </>
  );
}
