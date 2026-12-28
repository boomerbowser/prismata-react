import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Marquee } from './Marquee.js';

describe('Marquee', () => {
  it('is a named region, so a moving strip is not a mystery', () => {
    renderWithPrismata(<Marquee label="Latest releases"><span>One</span></Marquee>);
    expect(screen.getByRole('region', { name: 'Latest releases' })).toBeInTheDocument();
  });

  /* "Pausable on hover and focus" needs something a keyboard user can focus.
     The strip is also a scroll container, so the tab stop is what makes its
     content reachable. */
  it('takes a tab stop, so it can be paused without a pointer', () => {
    renderWithPrismata(<Marquee label="Latest releases"><span>One</span></Marquee>);
    expect(screen.getByRole('region')).toHaveAttribute('tabindex', '0');
  });

  /* "Removed entirely under reduced motion". The duplicate copy goes too: it
     exists only to make the loop seamless, and would otherwise read the same
     content twice. */
  it('renders one copy under reduced motion, not two', () => {
    renderWithPrismata(
      <Marquee label="Latest releases"><span>Prismata 2.1</span></Marquee>,
      { theme: { reduceMotion: true } },
    );
    expect(screen.getAllByText('Prismata 2.1')).toHaveLength(1);
  });

  /* jsdom lays nothing out, so the strip is given a width to have something to move. */
  it('is held by a control of its own, named for what a press does', async () => {
    const width = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(400);
    renderWithPrismata(<Marquee label="Latest releases"><span>One</span></Marquee>);
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Play' })).not.toHaveAttribute('aria-pressed');
    width.mockRestore();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(
      <Marquee label="Latest releases"><span>Prismata 2.1 · Slice J · Data display</span></Marquee>,
    );
    await expectNoAxeViolations(container);
  });
});
