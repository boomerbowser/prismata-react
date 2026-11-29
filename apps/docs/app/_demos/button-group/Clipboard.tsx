'use client';
/* Demo: Button group. */
import { Button, ButtonGroup } from '@prismata/react';

export default function Clipboard() {
  return (
    <ButtonGroup label="Clipboard">
      <Button variant="quiet">Cut</Button>
      <Button variant="quiet">Copy</Button>
      <Button variant="quiet">Paste</Button>
    </ButtonGroup>
  );
}
