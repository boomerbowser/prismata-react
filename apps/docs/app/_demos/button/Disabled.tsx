'use client';
/* Demo: disabled buttons. A disabled control never animates. */
import { Button, Group } from '@prismata/react';

export default function Disabled() {
  return (
    <Group gap="sm" align="center" wrap>
      <Button variant="primary" isDisabled>Publish</Button>
      <Button isDisabled>Save draft</Button>
    </Group>
  );
}
