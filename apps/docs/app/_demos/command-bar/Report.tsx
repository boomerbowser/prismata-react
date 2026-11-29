'use client';
/* Demo: Command bar with overflow. */
import { Button, CommandBar } from '@prismata/react';

export default function Report() {
  return (
    <div style={{ maxInlineSize: 360 }}>
      <CommandBar aria-label="Report commands" renderOverflow={(_hidden, count) => (count > 0 ? <Button variant="quiet">{count} more</Button> : null)}>
        <Button variant="quiet">Export</Button>
        <Button variant="quiet">Share</Button>
        <Button variant="quiet">Duplicate</Button>
        <Button variant="quiet">Archive</Button>
        <Button variant="quiet">Delete</Button>
      </CommandBar>
    </div>
  );
}
