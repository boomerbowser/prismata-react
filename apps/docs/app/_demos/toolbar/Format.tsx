'use client';
/* Demo: Toolbar, one tab stop with arrow keys inside. */
import { Button, Toolbar } from '@prismata/react';

export default function Format() {
  return (
    <Toolbar aria-label="Text formatting" variant="resin">
      <Button variant="quiet">Bold</Button>
      <Button variant="quiet">Italic</Button>
      <Button variant="quiet">Link</Button>
    </Toolbar>
  );
}
