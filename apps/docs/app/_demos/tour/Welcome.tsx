'use client';
/* Demo: Tour through three steps. */
import { useRef, useState } from 'react';
import { Button, Group, Tour } from '@prismata/react';

export default function Welcome() {
  const [open, setOpen] = useState(false);
  const create = useRef<HTMLButtonElement>(null);
  const share = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Group gap="sm">
        <Button onPress={() => setOpen(true)} variant="primary">Start the tour</Button>
        <Button ref={create}>New report</Button>
        <Button ref={share} variant="quiet">Share</Button>
      </Group>
      <Tour
        isOpen={open}
        onClose={() => setOpen(false)}
        steps={[
          { title: 'Welcome', children: 'Three things to know before you start.' },
          { target: create, title: 'Create a report', children: 'Every report starts here.' },
          { target: share, title: 'Share it', children: 'Invite people by email, or copy a link.' },
        ]}
      />
    </>
  );
}
