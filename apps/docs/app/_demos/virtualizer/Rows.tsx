'use client';
/* Demo: Virtualizer windowing two thousand rows. */
import { ListBox, ListBoxItem } from 'react-aria-components';
import { ListLayout, ScrollArea, Virtualizer } from '@prismata/react';

const rows = Array.from({ length: 2000 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));

export default function Rows() {
  return (
    <ScrollArea style={{ blockSize: 280, inlineSize: "100%" }} role="region" aria-label="Rows">
      <Virtualizer layout={ListLayout} layoutOptions={{ rowHeight: 40 }}>
        <ListBox aria-label="Two thousand rows" items={rows}>
          {(row) => <ListBoxItem id={row.id} textValue={row.label} style={{ padding: '8px 12px' }}>{row.label}</ListBoxItem>}
        </ListBox>
      </Virtualizer>
    </ScrollArea>
  );
}
