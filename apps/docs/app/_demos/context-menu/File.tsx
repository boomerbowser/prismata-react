'use client';
/* Demo: Context menu, by right-click or keyboard. */
import { Button, ContextMenu, Menu, MenuItem, MenuSeparator, Stack, Text } from '@prismata/react';

export default function File() {
  return (
    <ContextMenu menu={(anchor) => (
      <Menu label="File" triggerRef={anchor}>
        <MenuItem id="open">Open</MenuItem>
        <MenuItem id="rename">Rename…</MenuItem>
        <MenuSeparator />
        <MenuItem id="delete" isDestructive>Delete</MenuItem>
      </Menu>
    )}>
      <Stack gap="xs" align="start">
        <Text>Right-click the file, or focus it and press Shift+F10.</Text>
        <Button variant="quiet">proposal.pdf</Button>
      </Stack>
    </ContextMenu>
  );
}
