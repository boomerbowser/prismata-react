import { describe, expect, it, vi } from 'vitest';
import { renderWithPrismata, screen, userEvent, waitFor } from '../../test/render.js';
import { prismataHolds } from '../../theme/tokens.generated.js';
import { CopyButton } from './CopyButton.js';

describe('CopyButton', () => {
  it('copies the value and says what it copied', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderWithPrismata(<CopyButton value="npm i @prismata/react" label="Copy the install command" />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy the install command' }));

    expect(writeText).toHaveBeenCalledWith('npm i @prismata/react');
    /* Announced as well as drawn. A label change is visual only, so the live
       region speaks it. */
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toContain('Copy the install command');
    });
  });

  /* 04 Copy button, copied and error: the pad takes the status's pair. */
  it('signals success while it says it has copied', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    renderWithPrismata(<CopyButton value="x" />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    const done = await screen.findByRole('button', { name: 'Copied' });
    expect(done.dataset['prismataSignal']).toBe('success');
    expect(done.querySelector('[data-pr-glyph=check]')).not.toBeNull();
  });

  /* Claiming a copy that did not happen is the one thing it must never do. It says
     that it failed, because a control that shows nothing appears broken. */
  it('says so when the clipboard refuses, and never claims a copy', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });

    renderWithPrismata(<CopyButton value="x" label="Copy" copiedLabel="Copied" />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));

    const failed = await screen.findByRole('button', { name: 'Couldn’t copy' });
    expect(failed.dataset['prismataSignal']).toBe('danger');
    expect(screen.queryByText('Copied')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Couldn’t copy');
  });

  /* The hold is core's and is counted from the end of the movement, so what is typed here
     is only what the page asked for. */
  it('goes back to its own label once the hold is over', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    renderWithPrismata(<CopyButton value="x" resetAfterMs={500} />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByRole('button', { name: 'Copied' });
    await screen.findByRole('button', { name: 'Copy' }, { timeout: 8000 });
  });

  /* Meridian, 27 December 2026: the word that it failed stays the same 2 seconds. */
  it('keeps "Couldn’t copy" for core’s two seconds, then goes back', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    renderWithPrismata(<CopyButton value="x" />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByRole('button', { name: 'Couldn’t copy' });
    const from = performance.now();
    await screen.findByRole('button', { name: 'Copy' }, { timeout: 4000 });
    const stayed = performance.now() - from;
    expect(stayed).toBeGreaterThan(1800);
    expect(stayed).toBeLessThan(2600);
  });

  it('reads how long to stay from core', () => {
    expect(prismataHolds['copy-button'].copied).toBe(2000);
    expect(prismataHolds['copy-button'].error).toBe(2000);
    expect(prismataHolds['code-block'].copied).toBe(prismataHolds['copy-button'].copied);
  });
});
