import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Heatmap } from './Heatmap.js';

const rows = [[1, 8, null], [4, 2, 9]];
const rowLabels = ['Europe', 'Americas'];
const columnLabels = ['Mon', 'Tue', 'Wed'];

describe('Heatmap', () => {
  /* "Intensity is paired with a value; colour alone never carries meaning." */
  it('states every cell as a row, a column and a number', () => {
    renderWithPrismata(
      <Heatmap label="Incidents" rows={rows} rowLabels={rowLabels} columnLabels={columnLabels} />,
    );
    expect(screen.getByLabelText('Americas, Wed, 9')).toBeInTheDocument();
  });

  /* "No data" and "the least data" are different facts. A cell with nothing in
     it is the plot showing through, and it says so. */
  it('says a missing measurement rather than drawing the palest step', () => {
    const { container } = renderWithPrismata(
      <Heatmap label="Incidents" rows={rows} rowLabels={rowLabels} columnLabels={columnLabels} />,
    );
    const empty = screen.getByLabelText('Europe, Wed, no measurement');
    expect(empty.hasAttribute('data-empty')).toBe(true);
    expect(container.querySelectorAll('[data-empty]').length).toBe(1);
  });

  /* Each cell carries the ink Prismata measured against its own step, so its
     number is readable on its own paint. */
  it('gives every cell the ink measured against its own step', () => {
    const { container } = renderWithPrismata(
      <Heatmap label="Incidents" rows={rows} rowLabels={rowLabels} columnLabels={columnLabels} />,
    );
    const inks = new Set(Array.from(container.querySelectorAll('[role="graphics-symbol"]'))
      .map((cell) => (cell as HTMLElement).style.getPropertyValue('--cell-ink')));
    expect(inks.size).toBeGreaterThan(1);
    for (const ink of inks) expect(ink).toMatch(/--pr-chart-on-heat-\d|--pr-muted/);
  });

  /* A cell of nought, a cell nobody measured and a busy cell are each drawn
     differently. Drawing the first two alike would invent a zero. */
  it('tells a measured nought from a missing measurement', () => {
    renderWithPrismata(
      <Heatmap label="Incidents" rows={[[0, null]]} rowLabels={['Europe']} columnLabels={['Mon', 'Tue']} />,
    );
    const nought = screen.getByLabelText('Europe, Mon, 0');
    const missing = screen.getByLabelText('Europe, Tue, no measurement');
    expect(nought.hasAttribute('data-empty')).toBe(true);
    expect(nought.hasAttribute('data-missing')).toBe(false);
    expect(missing.hasAttribute('data-missing')).toBe(true);
  });

  /* A cell is narrower than a long name, and names drawn over each other cannot be read.
     Every column is still named by its cells and by the table. */
  it('leaves out the column names that would run into each other', () => {
    const { container } = renderWithPrismata(
      <Heatmap label="Sign-ins" rows={['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(() => [1, 2, 3, 4])} rowLabels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} columnLabels={['Morning', 'Midday', 'Afternoon', 'Evening']} />,
    );
    const drawn = Array.from(container.querySelectorAll('svg text')).map((text) => text.textContent);
    expect(drawn).toContain('Morning');
    expect(drawn).not.toContain('Midday');
    expect(screen.getByLabelText('Mon, Midday, 2')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(
      <Heatmap label="Incidents by day" rows={rows} rowLabels={rowLabels} columnLabels={columnLabels} />,
    );
    await expectNoAxeViolations(container);
  });

  /* Rows and columns, so each arrow is one of them (d133l1). */
  it('moves by row and by column, and stops at an edge', async () => {
    const user = userEvent.setup();
    renderWithPrismata(<Heatmap label="Hours" rowLabels={['Mon', 'Tue']} columnLabels={['9', '10', '11']} rows={[[1, 2, 3], [4, 5, 6]]} />);
    screen.getByLabelText(/^Mon, 9,/).focus();
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(screen.getByLabelText(/^Tue, 10,/)).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowLeft}{ArrowLeft}');
    expect(screen.getByLabelText(/^Tue, 9,/)).toHaveFocus();
  });
});
