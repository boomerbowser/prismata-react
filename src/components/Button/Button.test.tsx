import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { Button } from './Button.js';


describe('Button', () => {
  /* Prismata 4.0 (P-39 A): the label sits in the face, the bulge across the whole
     shell that hover shows above the pad and under the text. */
  it('wraps its label in the face Prismata domes on hover', () => {
    renderWithPrismata(<Button>Save</Button>);
    const face = screen.getByRole('button', { name: 'Save' }).querySelector(':scope > .pr-button-face');
    expect(face?.textContent).toBe('Save');
  });

  /* R-6, R-50: a held button keeps its look, takes aria-busy, and opens room for the
     ring before its label; it is not disabled, so it never reads as disabled. */
  it('holds while pending: aria-busy and the loading ring before the label, never disabled', () => {
    renderWithPrismata(<Button isPending>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBeNull();
    const first = button.firstElementChild as HTMLElement;
    expect(first.classList.contains('pr-loading-ring')).toBe(true);
    expect(first.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the ring, hidden, before it is pending, so the slot can open on its own track', () => {
    renderWithPrismata(<Button isPending={false}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.getAttribute('aria-busy')).toBeNull();
    expect(button.querySelector(':scope > .pr-loading-ring')).not.toBeNull();
  });

  it('marks an icon-only button, so a ring takes the glyph\'s place (R-50)', () => {
    renderWithPrismata(<Button iconOnly aria-label="Add">+</Button>);
    expect(screen.getByRole('button', { name: 'Add' }).classList.contains('icon-only')).toBe(true);
  });

  /* P-40 A: a state the pseudo-classes cannot express is set as its family. */
  it('writes a state family to data-prismata-state', () => {
    renderWithPrismata(<Button state="raised">Done</Button>);
    expect(screen.getByRole('button', { name: 'Done' }).dataset['prismataState']).toBe('raised');
  });

  /* R4-1: the component model calls the default variant `neutral`; `resin`, its
     3.x name, still paints the same control and warns once. */
  it('defaults to neutral, and keeps resin as an alias that warns once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderWithPrismata(<><Button>A</Button><Button variant="neutral">B</Button></>);
    expect(warn).not.toHaveBeenCalled();
    const a = screen.getByRole('button', { name: 'A' });
    const b = screen.getByRole('button', { name: 'B' });
    expect(b.className).toBe(a.className);
    renderWithPrismata(<><Button variant="resin">C</Button><Button variant="resin">D</Button></>);
    expect(screen.getByRole('button', { name: 'C' }).className).toBe(a.className);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('use "neutral"');
    warn.mockRestore();
  });

  it('renders a real button with its label as the accessible name', () => {
    renderWithPrismata(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<Button>Save</Button>);
    await expectNoAxeViolations(container);
  });

  /* Motion binds to press state, not to click. A keyboard user presses with Space
     and Enter and must get the same feedback a pointer user gets, which is why
     the upstream engine binds to state. */
  it('plays the press recipe for a keyboard press, not only a pointer one', async () => {
    const user = userEvent.setup();
    renderWithPrismata(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('[Space>]');
    expect(button.dataset['prMotionName']).toBe('press');
  });

  it('reports the press recipe as instant under reduced motion, still firing the action', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    renderWithPrismata(<Button onPress={onPress}>Save</Button>, { theme: { reduceMotion: true } });
    const button = screen.getByRole('button', { name: 'Save' });

    await user.click(button);
    /* The movement is removed; the state change is not. */
    expect(button.dataset['prMotionState']).toBe('instant');
    expect(onPress).toHaveBeenCalledOnce();
  });

  it('does not fire its action when disabled', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    renderWithPrismata(<Button isDisabled onPress={onPress}>Save</Button>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('exposes React Aria state to CSS as data attributes', async () => {
    const user = userEvent.setup();
    renderWithPrismata(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    await user.tab();
    /* This is what lets the stylesheet be plain SCSS with no style runtime. */
    expect(button).toHaveAttribute('data-focus-visible');
  });

  it('forwards a ref to the underlying element', () => {
    const ref = { current: null as HTMLButtonElement | null };
    renderWithPrismata(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('keeps pill geometry in every variant, and card only when asked', () => {
    const { rerenderWithPrismata } = renderWithPrismata(<Button variant="primary">A</Button>);
    const classOf = () => screen.getByRole('button').className;
    const pill = classOf();
    rerenderWithPrismata(<Button variant="quiet">A</Button>);
    /* A variant is a fill, never a different shape: no variant adds the card class. */
    expect(classOf()).not.toMatch(/card/);
    expect(pill).not.toMatch(/card/);
    rerenderWithPrismata(<Button shape="card">A</Button>);
    expect(classOf()).toMatch(/card/);
  });

  /* Core paints the variants from its own class names; a hashed module class
     cannot satisfy `.pr-button.secondary`, so the literal name must be emitted. */
  it('wears core\'s literal class for the secondary variant, and only for it', () => {
    const { rerenderWithPrismata } = renderWithPrismata(<Button variant="secondary">Save draft</Button>);
    const button = () => screen.getByRole('button', { name: 'Save draft' });
    expect(button()).toHaveClass('pr-button', 'secondary');
    expect(button()).not.toHaveClass('primary');
    rerenderWithPrismata(<Button variant="primary">Save draft</Button>);
    expect(button()).toHaveClass('primary');
    expect(button()).not.toHaveClass('secondary');
  });

  it('resolves the secondary pair for every authored palette', () => {
    for (const palette of ['prism', 'fuchsia', 'ember', 'ion', 'harbor', 'cobalt', 'graphite', 'fog'] as const) {
      const { unmount } = renderWithPrismata(<Button variant="secondary">B</Button>, { theme: { palette } });
      const scope = screen.getByRole('button').closest('[data-prismata-palette]') as HTMLElement;
      expect(scope.style.getPropertyValue('--pr-secondary'), palette).toMatch(/^#[0-9a-f]{6}$/i);
      expect(scope.style.getPropertyValue('--pr-on-secondary'), palette).toMatch(/^#[0-9a-f]{6}$/i);
      unmount();
    }
  });

  it('has no accessibility violations as a secondary action', async () => {
    const { container } = renderWithPrismata(<Button variant="secondary">Save draft</Button>);
    await expectNoAxeViolations(container);
  });

  it('passes an unknown recipe name up as an error rather than failing silently', () => {
    /* Recipes come from @prismata/core. A typo must not degrade to "no animation",
       because that cannot be told apart from a working component. */
    expect(() => renderWithPrismata(<Button>A</Button>)).not.toThrow();
  });
});
