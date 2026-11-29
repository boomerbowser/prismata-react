'use client';
/* Demo: Dialog with actions. */
import { useState } from 'react';
import { Button, Dialog, Group, TextInput } from '@prismata/react';

export default function Share() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Share project</Button>
      <Dialog
        title="Share this project"
        isOpen={open}
        onOpenChange={setOpen}
        isDismissable
        actions={(
          <Group gap="sm">
            <Button variant="quiet" onPress={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onPress={() => setOpen(false)}>Send invite</Button>
          </Group>
        )}
      >
        <TextInput label="Email" type="email" autoFocus />
      </Dialog>
    </>
  );
}
