import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { IconButton, CloseButton } from './IconButton.js';

const Star = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7h7l-5 5 2 7-7-4-7 4 2-7-5-5h7z" /></svg>;

describe('IconButton', () => {
  it('has no accessibility violations and takes its name from the label', async () => {
    const { container } = renderWithPrismata(<IconButton label="Add to favourites" icon={Star} />);
    expect(screen.getByRole('button', { name: 'Add to favourites' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  /* A screen reader reading both the icon's own title and the button's label
     says the thing twice. */
  it('hides the icon from assistive technology', () => {
    renderWithPrismata(<IconButton label="Add to favourites" icon={Star} />);
    const button = screen.getByRole('button', { name: 'Add to favourites' });
    expect(button.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  /* A toggle says it is one. Without aria-pressed the control announces the same
     thing whether it is on or off. */
  it('announces a toggle as a toggle', () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <IconButton label="Favourite" icon={Star} isSelected={false} />,
    );
    expect(screen.getByRole('button', { name: 'Favourite' }).getAttribute('aria-pressed')).toBe('false');

    rerenderWithPrismata(<IconButton label="Favourite" icon={Star} isSelected />);
    expect(screen.getByRole('button', { name: 'Favourite' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('is not a toggle unless it is one', () => {
    renderWithPrismata(<IconButton label="Favourite" icon={Star} />);
    expect(screen.getByRole('button', { name: 'Favourite' }).getAttribute('aria-pressed')).toBeNull();
  });

  it('presses', async () => {
    const onPress = vi.fn();
    renderWithPrismata(<IconButton label="Favourite" icon={Star} onPress={onPress} />);
    await userEvent.click(screen.getByRole('button', { name: 'Favourite' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('holds with a ring in the glyph\'s place and can still be pressed', async () => {
    const onPress = vi.fn();
    const { rerender } = renderWithPrismata(<IconButton label="Play" icon={Star} isPending onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Play' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.querySelector('.pr-loading-ring')).not.toBeNull();
    await userEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    rerender(<IconButton label="Play" icon={Star} onPress={onPress} />);
    expect(button).not.toHaveAttribute('aria-busy');
  });
});

describe('CloseButton', () => {
  /* A page with three dismissible things has three buttons called "Close", and a
     screen reader user listing the controls learns nothing about any of them. */
  it('names what it closes', () => {
    renderWithPrismata(<CloseButton closes="the filters panel" />);
    expect(screen.getByRole('button', { name: 'Close the filters panel' })).toBeInTheDocument();
  });

  /* 04 Actions: an icon button is core's round control, a close button the same
     shell with no pad, and a control on another control's plane has no coat. */
  it('wears core\'s round control by default, and its variants are Button\'s', () => {
    renderWithPrismata(<><IconButton label="A" icon={<svg />} /><IconButton label="B" icon={<svg />} variant="quiet" /><IconButton label="C" icon={<svg />} variant="bare" /></>);
    const classes = (name: string) => [...screen.getByRole('button', { name }).classList];
    expect(classes('A')).toEqual(expect.arrayContaining(['pr-button', 'icon-only']));
    expect(classes('A')).not.toContain('quiet');
    expect(classes('B')).toEqual(expect.arrayContaining(['pr-button', 'icon-only', 'quiet']));
    expect(classes('C')).toContain('pr-bare');
    expect(classes('C')).not.toContain('pr-button');
  });

  it('closes with the quiet shell and core\'s glyph', () => {
    renderWithPrismata(<CloseButton closes="the panel" />);
    const button = screen.getByRole('button', { name: 'Close the panel' });
    expect(button.classList.contains('quiet')).toBe(true);
    expect(button.querySelector('[data-pr-glyph=close]')).not.toBeNull();
  });
});
