import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { GeoMap } from './GeoMap.js';

const features = [
  {
    type: 'Feature', id: 'north', properties: { name: 'North' },
    geometry: { type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]] },
  },
  {
    type: 'Feature', id: 'south', properties: { name: 'South' },
    geometry: { type: 'Polygon', coordinates: [[[0, -10], [10, -10], [10, 0], [0, 0], [0, -10]]] },
  },
];

describe('GeoMap', () => {
  /* On a map the picture carries the identity of each mark as well as its
     value. A reader who cannot see it cannot tell which shape is which. */
  it('names every region and states its value', () => {
    renderWithPrismata(<GeoMap label="Sales" features={features} values={{ north: 42 }} />);
    expect(screen.getByLabelText('North, 42')).toBeInTheDocument();
  });

  /* A region the join missed is different from a region with the lowest value.
     Painting them the same would invent a measurement for every miss. */
  it('says a region has no value rather than painting it the lowest step', () => {
    renderWithPrismata(<GeoMap label="Sales" features={features} values={{ north: 42 }} />);
    const missed = screen.getByLabelText('South, no value');
    expect(missed.hasAttribute('data-empty')).toBe(true);
  });

  /* The Charts board: a region is the first series at 0.15 plus 0.8 of its share,
     and two values close together are still two strengths. */
  it('paints a region as strongly as its value, with no steps', () => {
    renderWithPrismata(<GeoMap label="Sales" features={features} values={{ north: 100, south: 98 }} />);
    const strength = (name: string): number => Number(screen.getByLabelText(name).style.getPropertyValue('--region-strength'));
    expect(strength('North, 100')).toBeCloseTo(0.95);
    expect(strength('South, 98')).toBeCloseTo(0.934);
  });

  it('tells a measured nought from a region with no value', () => {
    renderWithPrismata(<GeoMap label="Sales" features={features} values={{ north: 0 }} />);
    expect(screen.getByLabelText('North, 0')).toHaveAttribute('data-empty');
    expect(screen.getByLabelText('North, 0')).not.toHaveAttribute('data-missing');
    expect(screen.getByLabelText('South, no value')).toHaveAttribute('data-missing');
  });

  it('lists every region in the table, joined or not', () => {
    renderWithPrismata(<GeoMap label="Sales" features={features} values={{ north: 42 }} />);
    expect(screen.getByRole('rowheader', { name: 'North' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'South' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '—' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(
      <GeoMap label="Sales by region" features={features} values={{ north: 42, south: 18 }} />,
    );
    await expectNoAxeViolations(container);
  });
});
