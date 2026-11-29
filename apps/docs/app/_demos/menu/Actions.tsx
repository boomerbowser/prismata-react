'use client';
/* Demo: Menu with groups, shortcuts and a submenu. */
import { Button, Menu, MenuGroup, MenuItem, MenuSeparator, MenuTrigger, Submenu } from '@prismata/react';

export default function Actions() {
  return (
    <MenuTrigger>
      <Button>Actions</Button>
      <Menu label="Actions">
        <MenuGroup label="Edit">
          <MenuItem id="cut" shortcut="⌘X">Cut</MenuItem>
          <MenuItem id="copy" shortcut="⌘C">Copy</MenuItem>
          <MenuItem id="paste" shortcut="⌘V" isDisabled>Paste</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <Submenu label="Share">
          <Menu label="Share">
            <MenuItem id="link">Copy link</MenuItem>
            <MenuItem id="email">Send by email</MenuItem>
          </Menu>
        </Submenu>
        <MenuSeparator />
        <MenuItem id="delete" isDestructive>Delete permanently</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}
