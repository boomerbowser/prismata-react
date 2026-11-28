import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PrismataProvider, usePrismataTheme } from './PrismataProvider.js';
import { generatePalette } from './index.js';

function Probe() {
  const t = usePrismataTheme();
  return <output data-testid="p">{JSON.stringify({ custom: typeof t.palette === 'object', atmosphere: t.atmosphereStyle })}</output>;
}
const scope = () => screen.getByTestId('p').closest('[data-prismata-scope]') as HTMLElement;

describe('custom palettes and atmosphere styles', () => {
  const lagoon = generatePalette({ seed: '#00C2A8', name: 'Lagoon' }); /* prismata-allow-literal: a brand colour is the generator's input */

  it('takes a generated palette and publishes its roles, secondary included', () => {
    render(<PrismataProvider palette={lagoon} mode="dark"><Probe /></PrismataProvider>);
    expect(scope().style.getPropertyValue('--pr-primary').toUpperCase()).toBe(lagoon.modes.dark.primary);
    expect(scope().style.getPropertyValue('--pr-secondary').toUpperCase()).toBe(lagoon.modes.dark.secondary);
    expect(scope().getAttribute('data-prismata-palette')).toBe('custom-lagoon');
    expect(JSON.parse(screen.getByTestId('p').textContent!).custom).toBe(true);
  });

  it('defaults to the aurora atmosphere with no attribute, and inherits a chosen style', () => {
    const { unmount } = render(<PrismataProvider><Probe /></PrismataProvider>);
    expect(scope().hasAttribute('data-prismata-atmosphere')).toBe(false);
    unmount();
    render(<PrismataProvider atmosphereStyle="mesh"><PrismataProvider mode="dark"><Probe /></PrismataProvider></PrismataProvider>);
    expect(JSON.parse(screen.getByTestId('p').textContent!).atmosphere).toBe('mesh');
    expect(scope().getAttribute('data-prismata-atmosphere')).toBe('mesh');
  });

  it('refuses an unknown atmosphere style', () => {
    render(<PrismataProvider atmosphereStyle={'confetti' as never}><Probe /></PrismataProvider>);
    expect(JSON.parse(screen.getByTestId('p').textContent!).atmosphere).toBe('aurora');
  });
});
