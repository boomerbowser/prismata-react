import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { StatusBadge } from './StatusBadge.js';

describe('StatusBadge', () => {
  /* "The word carries the meaning. Symbol and colour are reinforcement, never
     the only signal." A reader who hears both hears "exclamation mark, Action
     blocked". */
  it('announces the word and not the symbol', () => {
    renderWithPrismata(<StatusBadge status="danger">Action blocked</StatusBadge>);
    expect(screen.getByText('Action blocked').querySelector('[aria-hidden="true"] svg')).not.toBeNull();
    expect(screen.getByText('Action blocked')).not.toHaveAttribute('aria-hidden');
  });

  /* The board draws a dash for neutral, on the page's second surface, where the older rule
     showed no mark at all. */
  it('draws one mark for every status, and a dash for neutral', () => {
    const marks = (['success', 'attention', 'danger', 'info', 'neutral'] as const).map((status) => {
      const { container, unmount } = renderWithPrismata(<StatusBadge status={status}>Word</StatusBadge>);
      const mark = container.querySelector('[aria-hidden="true"] svg')?.innerHTML;
      unmount();
      return mark;
    });
    expect(marks.every(Boolean)).toBe(true);
    expect(new Set(marks).size).toBe(5);
  });

  /* d137sl: a static compact element is framed in Frost. */
  it('is core\'s status badge, in Frost', () => {
    renderWithPrismata(<StatusBadge status="info" data-testid="badge">New</StatusBadge>);
    expect(screen.getByTestId('badge')).toHaveClass('pr-status');
  });

  it('carries the status as data, so the tested pair is selected in CSS', () => {
    renderWithPrismata(<StatusBadge status="attention" data-testid="badge">Review needed</StatusBadge>);
    expect(screen.getByTestId('badge').dataset['status']).toBe('attention');
  });

  /* Nothing moves at rest. A badge that animated as the page settled would be
     ambient motion, which 2.0 withdrew deliberately. */
  it('plays nothing on mount and plays on a change to success', () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <StatusBadge status="success" data-testid="badge">Ready</StatusBadge>,
    );
    const badge = screen.getByTestId('badge');
    expect(badge.dataset['prMotionName'] ?? badge.dataset['prMotionState']).toBeUndefined();

    rerenderWithPrismata(<StatusBadge status="info" data-testid="badge">Information</StatusBadge>);
    rerenderWithPrismata(<StatusBadge status="success" data-testid="badge">Ready</StatusBadge>);
    const played = screen.getByTestId('badge');
    expect(played.dataset['prMotionName'] ?? played.dataset['prMotionState']).toBeDefined();
  });

  /* Only two of the five states carry a recipe in the catalogue. */
  it('plays nothing for a status the catalogue assigns no recipe', () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <StatusBadge status="success" data-testid="badge">Ready</StatusBadge>,
    );
    rerenderWithPrismata(<StatusBadge status="info" data-testid="badge">Information</StatusBadge>);
    const badge = screen.getByTestId('badge');
    expect(badge.dataset['prMotionName'] ?? badge.dataset['prMotionState']).toBeUndefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<StatusBadge status="info">Information</StatusBadge>);
    await expectNoAxeViolations(container);
  });
});
