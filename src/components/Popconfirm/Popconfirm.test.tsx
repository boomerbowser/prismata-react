import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithPrismata, screen, waitFor } from '../../test/render.js';
import { Popconfirm } from './Popconfirm.js';
import { Button } from '../Button/Button.js';

describe('Popconfirm', () => {
  /* The decision this component makes. A confirmation exists because
     the action is hard to undo, and one that puts the destructive choice under
     the key the reader is already pressing has asked a question whose default
     answer is yes. Cancel is also what Escape does and what clicking away does,
     so the focused control and all three ways out agree. */
  it('opens with focus on cancel, not on confirm', async () => {
    renderWithPrismata(
      <Popconfirm label="Delete this project?" destructive>
        <Button>Delete</Button>
      </Popconfirm>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('confirms when the reader takes the second step', async () => {
    const onConfirm = vi.fn();
    renderWithPrismata(
      <Popconfirm label="Delete this project?" onConfirm={onConfirm}>
        <Button>Delete</Button>
      </Popconfirm>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  /* A confirmation that can be pressed twice has confirmed twice. A held button
     (R-6) is never drawn disabled: it is busy, and a second press does nothing. */
  it('holds the confirm button while it is in flight', async () => {
    const onConfirm = vi.fn();
    renderWithPrismata(
      <Popconfirm label="Delete this project?" pending onConfirm={onConfirm}>
        <Button>Delete</Button>
      </Popconfirm>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const confirm = await screen.findByRole('button', { name: 'Confirm' });
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expect(confirm).not.toBeDisabled();
    expect(screen.getByRole('dialog')).toHaveTextContent('Working');
    await userEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  /* Both controls close it. Without `slot="close"` on confirm, an uncontrolled
     caller confirms and the popover stays open, still asking the question. */
  it('closes itself after confirming', async () => {
    renderWithPrismata(
      <Popconfirm label="Delete this project?" onConfirm={() => {}}>
        <Button>Delete</Button>
      </Popconfirm>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
  });
});