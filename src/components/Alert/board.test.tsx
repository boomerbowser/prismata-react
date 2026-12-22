import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { Banner } from '../Banner/Banner.js';
import { EmptyState } from '../EmptyState/EmptyState.js';
import { Loader } from '../Loader/Loader.js';
import { Progress } from '../Progress/Progress.js';
import { Result } from '../Result/Result.js';
import { Tour } from '../Tour/Tour.js';
import { Alert } from './Alert.js';

/* The feedback pass: what the board draws that the markup has to carry. */
describe('feedback on the board', () => {
  it('draws an alert as a Frost frame with a core glyph in its symbol well and a quiet close', async () => {
    const { container } = renderWithPrismata(<Alert status="success" title="Saved" dismissible />);
    const alert = container.querySelector('[role]')!;
    expect(alert.className).toContain('pr-frost');
    expect(alert.className).toContain('reading');
    expect(container.querySelector('svg[data-pr-glyph]')).not.toBeNull();
    const close = screen.getByRole('button', { name: 'Dismiss: Saved' });
    expect(close.className).toContain('quiet');
  });

  it('draws a banner on the same frame', () => {
    const { container } = renderWithPrismata(<Banner onDismiss={() => {}}>Maintenance at 22:00</Banner>);
    expect(container.querySelector('.pr-frost.reading')).not.toBeNull();
  });

  it('puts a glyph above an empty state\'s title, by state, and lets a caller replace it', () => {
    const { container, rerender } = renderWithPrismata(<EmptyState state="empty" title="No projects yet" />);
    expect(container.querySelector('svg')?.getAttribute('data-pr-glyph')).toBe('folder');
    rerender(<EmptyState state="no-results" title="No results" />);
    expect(container.querySelector('svg')?.getAttribute('data-pr-glyph')).toBe('search');
    rerender(<EmptyState state="empty" title="None" illustration={<i data-testid="mine" />} />);
    expect(screen.getByTestId('mine')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
  });

  it('draws a result\'s symbol with a core glyph', () => {
    const { container } = renderWithPrismata(<Result outcome="success" title="Payment sent" />);
    expect(container.querySelector('svg[data-pr-glyph]')).not.toBeNull();
  });

  it('takes a progress bar\'s fill from core, and signals a finished or failed one', () => {
    const { container, rerender } = renderWithPrismata(<Progress label="Upload" value={40} />);
    const bar = container.querySelector('.pr-progress') as HTMLElement;
    expect(bar.style.getPropertyValue('--pr-progress-value')).toBe('40%');
    expect(bar.getAttribute('data-prismata-signal')).toBeNull();
    rerender(<Progress label="Upload" value={100} />);
    expect(container.querySelector('.pr-progress')!.getAttribute('data-prismata-signal')).toBe('success');
    rerender(<Progress label="Upload" value={40} state="error" />);
    expect(container.querySelector('.pr-progress')!.getAttribute('data-prismata-signal')).toBe('danger');
  });

  it('draws the loader as core\'s own ring', () => {
    const { container } = renderWithPrismata(<Loader label="Loading" />);
    expect(container.querySelector('.pr-loader')).not.toBeNull();
  });

  it('draws a tour where the caller says, not only on the page', async () => {
    function Scene() {
      const host = useRef<HTMLDivElement>(null);
      const target = useRef<HTMLButtonElement>(null);
      const [mounted, setMounted] = useState(false);
      return (
        <div>
          <div ref={(node) => { host.current = node; if (node && !mounted) setMounted(true); }} data-testid="host" />
          <button type="button" ref={target}>Publish</button>
          {mounted ? (
            <Tour
              isOpen
              step={0}
              onStepChange={() => {}}
              onClose={() => {}}
              container={host.current}
              steps={[{ target, title: 'Publish here' }]}
            />
          ) : null}
        </div>
      );
    }
    renderWithPrismata(<Scene />);
    const host = await screen.findByTestId('host');
    await userEvent.tab();
    expect(host.contains(await screen.findByText('Publish here'))).toBe(true);
  });
});
