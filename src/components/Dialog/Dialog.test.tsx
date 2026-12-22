import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { Dialog } from './Dialog.js';
import { Button } from '../Button/Button.js';


describe('Dialog', () => {
  it('is not in the document until it is open', () => {
    renderWithPrismata(<Dialog title="Settings">Body</Dialog>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('exposes its title as the accessible name', () => {
    renderWithPrismata(<Dialog isOpen title="Settings">Body</Dialog>);
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { baseElement } = renderWithPrismata(
      <Dialog isOpen title="Settings"><p>Body</p></Dialog>,
    );
    await expectNoAxeViolations(baseElement);
  });

  /* React Aria owns focus containment and its return. This checks that the
     component does not break it by rendering the parts in the wrong order. */
  it('moves focus into the dialog and traps it there', async () => {
    const user = userEvent.setup();
    renderWithPrismata(
      <Dialog isOpen title="Settings">
        <Button>First</Button>
        <Button>Second</Button>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog.contains(document.activeElement)).toBe(true);

    await user.tab();
    await user.tab();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderWithPrismata(
      <Dialog isOpen onOpenChange={onOpenChange} title="Settings">Body</Dialog>,
    );
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  /* Prismata 4.0 (R-9, R-26): the dialog is a Resin frame, core's `.pr-dialog`,
     holding the Haze reading surface, `.pr-dialog-reading`, with the title and
     body inside it and the actions on the Resin below it. 3.x drew a bare Haze
     surface; the baseline changes that, so this test changed with it. */
  it('is a Resin frame holding a Haze reading surface, with the actions on the Resin', () => {
    renderWithPrismata(
      <Dialog isOpen title="Settings" actions={<button type="button">Save</button>}>Body</Dialog>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('pr-dialog');
    const reading = dialog.querySelector(':scope > .pr-dialog-reading');
    expect(reading).not.toBeNull();
    expect(reading).toContainElement(screen.getByRole('heading', { name: 'Settings' }));
    expect(reading).toContainElement(screen.getByText('Body'));
    expect(reading).not.toContainElement(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Save' }).closest('footer')?.parentElement).toBe(dialog);
  });

  /* R-20: the overlay beneath is the provider's, Glimmer by default, unless the
     dialog names one. */
  it('draws the overlay beneath it, the provider\'s or its own', () => {
    const { baseElement, unmount } = renderWithPrismata(<Dialog isOpen title="A">Body</Dialog>);
    const wash = baseElement.querySelector('.pr-overlay[data-pr-wash]');
    expect(wash).not.toBeNull();
    expect(wash).not.toHaveAttribute('data-prismata-overlay');
    unmount();
    const own = renderWithPrismata(<Dialog isOpen title="B" overlay="sky">Body</Dialog>);
    expect(own.baseElement.querySelector('.pr-overlay[data-pr-wash]')).toHaveAttribute('data-prismata-overlay', 'sky');
  });

  /* A dialog can overflow on a phone. Its body scrolls, with Prismata's Frost
     scrollbar because a dialog is a reading surface. The surface itself does not
     scroll, because it carries the material. */
  it('scrolls its body with the Frost scrollbar, leaving the surface to the material', () => {
    renderWithPrismata(<Dialog isOpen title="Terms">Body</Dialog>);
    const body = screen.getByText('Body').closest('.pr-scroll-frost');
    expect(body).not.toBeNull();
    expect(body?.className).not.toMatch(/\bpr-scroll-resin\b/);

    /* The heading stays out of the scroller, so it remains visible. */
    expect(screen.getByRole('heading', { name: 'Terms' }).closest('.pr-scroll-frost')).toBeNull();
  });
});
