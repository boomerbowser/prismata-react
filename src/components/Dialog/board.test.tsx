import { describe, expect, it, vi } from 'vitest';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { Button } from '../Button/Button.js';
import { CommandPalette } from '../CommandPalette/CommandPalette.js';
import { FloatingWindow } from '../FloatingWindow/FloatingWindow.js';
import { HoverCard } from '../HoverCard/HoverCard.js';
import { Menu, MenuItem, MenuTrigger } from '../Menu/Menu.js';

/* The overlays pass: what the board draws that the markup has to carry. */
describe('overlays on the board', () => {
  it('draws a menu row held at the convex state as a raised Haze plate', () => {
    renderWithPrismata(
      <MenuTrigger isOpen>
        <Button>Actions</Button>
        <Menu label="Actions">
          <MenuItem id="a" state="convex">Duplicate</MenuItem>
          <MenuItem id="b">Archive</MenuItem>
        </Menu>
      </MenuTrigger>,
    );
    const held = screen.getByRole('menuitem', { name: 'Duplicate' });
    expect(held.getAttribute('data-prismata-state')).toBe('convex');
    expect(held.className).toContain('pr-haze');
    expect(screen.getByRole('menuitem', { name: 'Archive' }).className).not.toContain('raised');
  });

  it('dips the trigger while its menu is open', async () => {
    renderWithPrismata(
      <MenuTrigger isOpen>
        <Button>Actions</Button>
        <Menu label="Actions"><MenuItem id="a">One</MenuItem></Menu>
      </MenuTrigger>,
    );
    const trigger = screen.getByRole('button', { name: 'Actions' });
    await vi.waitFor(() => expect(trigger.getAttribute('data-prismata-state')).toBe('dipped'));
  });

  it('holds a hover card open when asked to', () => {
    renderWithPrismata(
      <HoverCard isOpen label="Meridian" trigger={<a href="#x">Meridian</a>}>Design studio</HoverCard>,
    );
    expect(screen.getByText('Design studio')).toBeTruthy();
  });

  it('puts a close button on a window that is given onClose', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithPrismata(
      <FloatingWindow label="Inspector" onClose={onClose} defaultRect={{ x: 0, y: 0, width: 240, height: 160 }}>
        <p>body</p>
      </FloatingWindow>,
    );
    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('says a palette is searching, apart from loading', () => {
    renderWithPrismata(
      <CommandPalette isOpen onOpenChange={() => undefined} onAction={() => undefined} isSearching commands={[]} />,
    );
    expect(screen.getByText('Searching…')).toBeTruthy();
  });
});
