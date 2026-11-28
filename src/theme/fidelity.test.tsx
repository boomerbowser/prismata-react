import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { PrismataProvider } from './PrismataProvider.js';
import { usePrismataFidelity } from './fidelity.js';

function Probe({ id = 'probe' }: { id?: string }) {
  const f = usePrismataFidelity();
  return <output data-testid={id}>{JSON.stringify({ requested: f.requested, tier: f.tier, reason: f.reason })}</output>;
}
const read = (id = 'probe') => JSON.parse(screen.getByTestId(id).textContent ?? '{}');
const scope = (id = 'probe') => screen.getByTestId(id).closest('[data-prismata-scope]')!;

describe('fidelity tiers', () => {
  it('renders baseline by default, with no attribute', () => {
    render(<PrismataProvider><Probe /></PrismataProvider>);
    expect(read()).toEqual({ requested: 'baseline', tier: 'baseline', reason: 'requested' });
    expect(scope().hasAttribute('data-prismata-fidelity')).toBe(false);
  });

  it('reports baseline outside a provider rather than throwing', () => {
    render(<Probe />);
    expect(read().tier).toBe('baseline');
  });

  it('renders a requested tier at once when no device rule could change it', () => {
    render(<PrismataProvider fidelity="lite"><Probe /></PrismataProvider>);
    expect(read().tier).toBe('lite');
    expect(scope().getAttribute('data-prismata-fidelity')).toBe('lite');
  });

  it('holds auto at baseline until the device is known, then resolves it', async () => {
    render(<PrismataProvider fidelity="auto"><Probe /></PrismataProvider>);
    expect(read()).toMatchObject({ tier: 'baseline', reason: 'pending' });
    await waitFor(() => expect(read().reason).not.toBe('pending'));
    /* jsdom reports no GPU, memory or data saver, so auto chooses full. */
    expect(read()).toMatchObject({ tier: 'full', reason: 'auto' });
    expect(scope().getAttribute('data-prismata-fidelity')).toBe('full');
  });

  it('applies device rules, first match wins, and says which', async () => {
    const rules = [
      { name: 'desktop Linux', when: { platform: 'Linux' }, tier: 'lite' as const },
      { when: {}, tier: 'lite' as const },
    ];
    render(<PrismataProvider fidelity="full" fidelityRules={rules}><Probe /></PrismataProvider>);
    /* A rule could take full away, so it waits for the device. */
    expect(read().tier).toBe('baseline');
    await waitFor(() => expect(read().reason).toMatch(/^rule /));
    expect(read().tier).toBe('lite');
  });

  it('renders baseline under the opaque effects setting whatever was asked', async () => {
    render(<PrismataProvider fidelity="full" effects="opaque"><Probe /></PrismataProvider>);
    await waitFor(() => expect(read().reason).not.toBe('pending'));
    expect(read()).toMatchObject({ tier: 'baseline', reason: 'accessibility setting' });
    expect(scope().hasAttribute('data-prismata-fidelity')).toBe(false);
  });

  it('is inherited by a nested provider, which may ask for its own', () => {
    render(
      <PrismataProvider fidelity="lite">
        <Probe id="outer" />
        <PrismataProvider mode="dark"><Probe id="inherits" /></PrismataProvider>
        <PrismataProvider fidelity="baseline"><Probe id="own" /></PrismataProvider>
      </PrismataProvider>,
    );
    expect(read('outer').tier).toBe('lite');
    expect(read('inherits').tier).toBe('lite');
    expect(read('own').tier).toBe('baseline');
    expect(scope('own').hasAttribute('data-prismata-fidelity')).toBe(false);
  });

  it('gives overlays the scope\'s tier', () => {
    render(<PrismataProvider fidelity="lite"><Probe /></PrismataProvider>);
    const overlays = document.querySelector('[data-prismata-overlays]');
    expect(overlays?.getAttribute('data-prismata-fidelity')).toBe('lite');
  });
});
