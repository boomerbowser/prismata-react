import { act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { AppBar } from './AppBar.js';

describe('AppBar', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<AppBar title="Workspace" />);
    await expectNoAxeViolations(container);
  });

  /* A page has one banner. A bar inside a panel, a dialog or a split view is not
     it, and claiming the role there gives a screen reader two to choose between,
     so the role can be declined. */
  it('is the banner by default and can decline the role', () => {
    const { rerenderWithPrismata } = renderWithPrismata(<AppBar title="Workspace" />);
    expect(screen.getByRole('banner')).toBeInTheDocument();

    rerenderWithPrismata(<AppBar title="Panel" isBanner={false} />);
    expect(screen.queryByRole('banner')).toBeNull();
  });

  /* The title is the page heading or labels one. Given h1 it is the heading.
     Otherwise it is text, and the product's own heading lives below. */
  it('is a heading only when it is asked to be one', () => {
    const { rerenderWithPrismata } = renderWithPrismata(<AppBar title="Workspace" />);
    expect(screen.queryByRole('heading')).toBeNull();

    rerenderWithPrismata(<AppBar title="Workspace" titleAs="h1" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Workspace' })).toBeInTheDocument();
  });

  it('starts at rest, before anything has scrolled past it', () => {
    renderWithPrismata(<AppBar title="Workspace" data-testid="bar" />);
    expect(screen.getByTestId('bar').dataset['prState']).toBe('at-rest');
  });

  /* A point of height for each point scrolled, over the first 16, and back again. */
  it('condenses with the scroll, point for point', () => {
    const page = document.documentElement;
    const room = vi.spyOn(page, 'scrollHeight', 'get').mockReturnValue(page.clientHeight + 400);
    renderWithPrismata(<AppBar title="Workspace" data-testid="bar" />);
    const bar = screen.getByTestId('bar');
    const at = (y: number): string => {
      act(() => { Object.defineProperty(window, 'scrollY', { value: y, configurable: true }); window.dispatchEvent(new Event('scroll')); });
      return `${bar.style.getPropertyValue('--pr-app-bar-condensed')} ${bar.dataset['prState']}`;
    };
    expect(at(4)).toBe('0.25 scrolled');
    expect(at(200)).toBe('1 condensed');
    expect(at(8)).toBe('0.5 scrolled');
    expect(at(0)).toBe('0 at-rest');
    room.mockRestore();
  });

  /* Condensing gives the room back to the content, so a view that barely scrolls would
     stop scrolling, grow the bar, scroll again, and shake. */
  it('stays at rest in a view that hardly scrolls', () => {
    const page = document.documentElement;
    const room = vi.spyOn(page, 'scrollHeight', 'get').mockReturnValue(page.clientHeight + 20);
    renderWithPrismata(<AppBar title="Workspace" data-testid="bar" />);
    act(() => { Object.defineProperty(window, 'scrollY', { value: 20, configurable: true }); window.dispatchEvent(new Event('scroll')); });
    expect(screen.getByTestId('bar').style.getPropertyValue('--pr-app-bar-condensed')).toBe('0');
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    room.mockRestore();
  });

  it('is always short when it is told to be', () => {
    renderWithPrismata(<AppBar title="Workspace" isCondensed data-testid="bar" />);
    expect(screen.getByTestId('bar').dataset['prState']).toBe('condensed');
  });
});
