import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { CandlestickChart } from './CandlestickChart.js';

const candles = [
  { period: 'Mon', open: 100, high: 108, low: 98, close: 106 },
  { period: 'Tue', open: 106, high: 107, low: 99, close: 101 },
  { period: 'Wed', open: 101, high: 104, low: 100, close: 101 },
];

describe('CandlestickChart', () => {
  it('states all four values for every period', () => {
    renderWithPrismata(<CandlestickChart label="Price" candles={candles} />);
    expect(screen.getByLabelText('Mon, rose, open 100, high 108, low 98, close 106'))
      .toBeInTheDocument();
  });

  /* "Never red and green alone": the direction is a fill as well as a colour
     (hollow rose, filled fell), and a word in the label and in the table. */
  it('carries the direction as a fill and as a word, not only as a colour', () => {
    const { container } = renderWithPrismata(<CandlestickChart label="Price" candles={candles} />);
    const directions = Array.from(container.querySelectorAll('[data-direction]'))
      .map((candle) => (candle as HTMLElement).dataset['direction']);
    expect(directions).toEqual(['rose', 'fell', 'rose']);
    expect(screen.getByRole('cell', { name: 'fell' })).toBeInTheDocument();
  });

  /* Core 5.14.0: a rising body is an outline at the wick's weight, inside the body's width,
     and its wick stops at the body. A falling one is filled, on a whole wick. */
  it('draws a rising candle hollow, with its wick in two pieces that stop at the body', () => {
    const { container } = renderWithPrismata(<CandlestickChart label="Price" candles={candles} />);
    const [rose, fell] = Array.from(container.querySelectorAll('[data-direction]'));
    const at = (root: Element | undefined, part: string, name: string): number =>
      Number(root?.querySelector(`[data-part="${part}"]`)?.getAttribute(name));

    const weight = at(rose, 'outline', 'stroke-width');
    const top = at(rose, 'outline', 'y') - weight / 2;
    const foot = at(rose, 'outline', 'y') + at(rose, 'outline', 'height') + weight / 2;
    expect(weight).toBe(1.5);
    expect(at(rose, 'upper-wick', 'y2')).toBeCloseTo(top, 3);
    expect(at(rose, 'lower-wick', 'y1')).toBeCloseTo(foot, 3);
    expect(at(rose, 'outline', 'width') + weight).toBeCloseTo(at(fell, 'body', 'width'), 3);
    expect(rose?.querySelector('[data-part="body"], [data-part="wick"]')).toBeNull();
    expect(fell?.querySelectorAll('[data-part="wick"]')).toHaveLength(1);
    expect(fell?.querySelector('[data-part="outline"]')).toBeNull();
  });

  /* A period that opened and closed at the same price is still a candle. */
  it('draws a body for an unchanged period rather than nothing', () => {
    const { container } = renderWithPrismata(
      <CandlestickChart label="Price" candles={[{ period: 'Mon', open: 100, high: 104, low: 98, close: 100 }]} />,
    );
    const body = container.querySelector('rect');
    expect(Number(body?.getAttribute('height'))).toBeGreaterThan(0);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<CandlestickChart label="Price" candles={candles} />);
    await expectNoAxeViolations(container);
  });
});
