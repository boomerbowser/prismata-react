import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { FunnelChart } from './FunnelChart.js';

const stages = [
  { name: 'Visited', value: 1200 },
  { name: 'Signed up', value: 600 },
  { name: 'Activated', value: 408 },
  { name: 'Paid', value: 102 },
];

describe('FunnelChart', () => {
  /* A stage can be relative to the first stage or to the one before. People
     mean different things by "conversion", so both are stated. */
  it('states both shares, of the first stage and of the one before', () => {
    renderWithPrismata(<FunnelChart label="Signup funnel" stages={stages} />);
    expect(screen.getByLabelText('Activated, 408, 34% of the first stage, 68% of the one before'))
      .toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Of the first' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Of the previous' })).toBeInTheDocument();
  });

  /* The first stage has nothing before it, so it has no previous share. */
  it('gives the first stage no previous share', () => {
    renderWithPrismata(<FunnelChart label="Signup funnel" stages={stages} />);
    expect(screen.getByLabelText('Visited, 1200, 100% of the first stage')).toBeInTheDocument();
  });

  /* Every label stands beside its band, so a narrow stage reads as well as a
     wide one and none is written on a colour. */
  it('puts every label beside its band, in one column', () => {
    const { container } = renderWithPrismata(<FunnelChart label="Signup funnel" stages={stages} />);
    const labels = [...container.querySelectorAll('svg text')];
    expect(labels.map((one) => one.textContent)).toEqual(
      ['Visited', 'Signed up', 'Activated', 'Paid'].map((name) => expect.stringContaining(name)),
    );
    expect(new Set(labels.map((one) => one.getAttribute('x'))).size).toBe(1);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<FunnelChart label="Signup funnel" stages={stages} />);
    await expectNoAxeViolations(container);
  });
});
