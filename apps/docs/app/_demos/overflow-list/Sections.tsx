'use client';
/* Demo: Overflow list that moves what does not fit into a menu. */
import { Button, Menu, MenuItem, MenuTrigger, OverflowList } from '@prismata/react';

const sections = ['Overview', 'Materials', 'Components', 'Catalogue', 'Icons', 'Tokens', 'Motion'];

export default function Sections() {
  return (
    <div style={{ maxInlineSize: 420 }}>
      <OverflowList
        gap="sm"
        renderOverflow={(hidden, count) => (count > 0 ? (
          <MenuTrigger>
            <Button variant="quiet">{count} more</Button>
            <Menu label="More sections">
              {hidden.map((item, i) => <MenuItem key={i} id={String(i)}>{item}</MenuItem>)}
            </Menu>
          </MenuTrigger>
        ) : null)}
      >
        {sections.map((s) => <Button key={s} variant="quiet">{s}</Button>)}
      </OverflowList>
    </div>
  );
}
