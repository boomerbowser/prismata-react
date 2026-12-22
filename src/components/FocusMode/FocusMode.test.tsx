import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, waitFor } from '../../test/render.js';
import { FocusMode } from './FocusMode.js';
import { getRecipe } from '../../motion/useMotion.js';
/* R-42 made every recipe twice as long; an exit is waited out at its own length, read from Prismata. */
const EXIT_WAIT = (getRecipe('page-out')?.duration ?? 1000) + 1000;

const chrome = <button type="button">Sidebar</button>;

describe('FocusMode', () => {
  it('shows the chrome when it is off and removes it when it is on', async () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <FocusMode chrome={chrome}><p>The task</p></FocusMode>,
    );
    expect(screen.getByRole('button', { name: 'Sidebar' })).toBeInTheDocument();

    rerenderWithPrismata(<FocusMode chrome={chrome} isOn><p>The task</p></FocusMode>);
    /* Removed once it has played `page-out`, and inert while it does. */
    await waitFor(() => { expect(screen.queryByRole('button', { name: 'Sidebar' })).toBeNull(); }, { timeout: EXIT_WAIT });
    expect(screen.getByText('The task')).toBeInTheDocument();
  });

  /* Not shrunk, not transparent, not `visibility: hidden`. Chrome that is
     invisible and still focusable lets a keyboard reader tab into something
     nobody can see. */
  it('leaves nothing of the chrome behind to tab into', () => {
    const { container } = renderWithPrismata(
      <FocusMode chrome={chrome} isOn><p>The task</p></FocusMode>,
    );
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  /* Focus resting in the chrome when the mode turns on is on an element about
     to unmount. It falls to the document body, a keyboard reader starts again
     from the top of the page, and a screen reader says nothing. */
  it('moves focus out of the chrome before the chrome goes', async () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <FocusMode chrome={chrome}><p>The task</p></FocusMode>,
    );
    screen.getByRole('button', { name: 'Sidebar' }).focus();

    rerenderWithPrismata(<FocusMode chrome={chrome} isOn><p>The task</p></FocusMode>);
    await waitFor(() => {
      expect(document.activeElement).not.toBe(document.body);
      expect(screen.getByText('The task').closest('[tabindex="-1"]')).toHaveFocus();
    }, { timeout: EXIT_WAIT });
  });

  /* A reader already working in the task keeps their place. Moving focus
     unconditionally would take it away from them. */
  it('leaves focus alone when it was never in the chrome', async () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <FocusMode chrome={chrome}><button type="button">In the task</button></FocusMode>,
    );
    const working = screen.getByRole('button', { name: 'In the task' });
    working.focus();

    rerenderWithPrismata(
      <FocusMode chrome={chrome} isOn><button type="button">In the task</button></FocusMode>,
    );
    await waitFor(() => { expect(working).toHaveFocus(); }, { timeout: EXIT_WAIT });
  });

  it('announces entering and leaving', async () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <FocusMode chrome={chrome}><p>The task</p></FocusMode>,
    );
    rerenderWithPrismata(<FocusMode chrome={chrome} isOn><p>The task</p></FocusMode>);
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Focus mode on');
    }, { timeout: EXIT_WAIT });

    rerenderWithPrismata(<FocusMode chrome={chrome}><p>The task</p></FocusMode>);
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Focus mode off');
    }, { timeout: EXIT_WAIT });
  });

  it('has no axe violations', async () => {
    const { container } = renderWithPrismata(
      <FocusMode chrome={chrome}><p>The task</p></FocusMode>,
    );
    await expectNoAxeViolations(container);
  });
});
