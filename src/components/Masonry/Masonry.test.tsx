import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Masonry } from './Masonry.js';

describe('Masonry', () => {
  /* A multi-column layout fills each column top to bottom, so the visual order is
     columnar while the reading order is not. For a gallery that is expected; for
     an ordered set the set has to be explicit, or the positions are unfollowable. */
  it('is presentational by default and a list when the items are a set', () => {
    const { rerenderWithPrismata } = renderWithPrismata(
      <Masonry data-testid="m"><div>One</div></Masonry>,
    );
    expect(screen.queryByRole('list')).toBeNull();

    rerenderWithPrismata(<Masonry as="ul" data-testid="m"><li>One</li></Masonry>);
    expect(screen.getByRole('list')).toBe(screen.getByTestId('m'));
  });

  it('takes its columns and gap as custom properties', () => {
    renderWithPrismata(<Masonry columns={4} gap="lg" data-testid="m"><div>x</div></Masonry>);
    const el = screen.getByTestId('m');
    expect(el.style.getPropertyValue('--pr-masonry-columns')).toBe('4');
    expect(el.style.getPropertyValue('--pr-masonry-gap')).toBe('var(--pr-spacing-lg)');
  });

  /* Core's `sizing.placement`, `shortest-column` (Meridian, 28 December 2026). The drawn
     columns are measured in a browser (`verify:behaviour`); this is the rule. */
  describe('puts each tile in the shortest column', () => {
    afterEach(() => { vi.restoreAllMocks(); });
    const wall = (heights: number[], columns: number): React.JSX.Element => (
      <Masonry data-testid="m" style={{ '--_columns': columns } as React.CSSProperties}>
        {heights.map((height) => <div key={height} data-height={height} />)}
      </Masonry>
    );
    const columns = (): Record<string, string> => Object.fromEntries(Array.from(screen.getByTestId('m').children)
      .map((tile) => [(tile as HTMLElement).dataset['height']!, (tile as HTMLElement).style.getPropertyValue('--_column')]));
    const measured = (): void => {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function height(this: HTMLElement) { return Number(this.dataset['height'] ?? 0); });
    };

    it('so far, the first of equals', () => {
      measured();
      renderWithPrismata(wall([120, 200, 80, 160, 100], 3));
      expect(columns()).toEqual({ 120: '1', 200: '2', 80: '3', 160: '3', 100: '1' });
    });

    it('and leaves it there while the number of columns is the same', () => {
      measured();
      const { rerenderWithPrismata } = renderWithPrismata(wall([120, 200, 80], 3));
      rerenderWithPrismata(wall([300, 120, 200, 80], 3));
      expect(columns()).toEqual({ 300: '3', 120: '1', 200: '2', 80: '3' });
      rerenderWithPrismata(wall([120, 200, 80], 2));
      expect(columns()).toEqual({ 120: '1', 200: '2', 80: '1' });
    });
  });
});
