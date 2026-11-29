'use client';
/* Demo: Menubar of document menus. */
import { Button, Menu, MenuItem, MenuTrigger, Menubar } from '@prismata/react';

const menus = { File: ['New', 'Open…', 'Save'], Edit: ['Undo', 'Cut', 'Paste'], View: ['Zoom in', 'Zoom out'] };

export default function Document() {
  return (
    <Menubar aria-label="Document">
      {Object.entries(menus).map(([name, items]) => (
        <MenuTrigger key={name}>
          <Button variant="quiet">{name}</Button>
          <Menu label={name}>
            {items.map((item) => <MenuItem key={item} id={item}>{item}</MenuItem>)}
          </Menu>
        </MenuTrigger>
      ))}
    </Menubar>
  );
}
