import { describe, expect, it } from 'vitest';
import resolver from '@prismata/core/resolver';
import { floatReachInline } from './floatReach.js';

const floatAt = (elevation: number, mode: 'light' | 'dark' = 'light'): string =>
  (resolver.resolve({
    palette: 'prism', mode, atmosphere: 90, translucency: 35, elevation, radius: 28,
    density: 'comfortable', font: 'manrope',
  }, mode) as Record<string, string>)['--pr-shadow-float']!;

describe('floatReachInline', () => {
  /* Read from the resolver's own output, so the expectation follows Prismata:
     at the default elevation the widest outer layer is `0 16px 30px`. */
  it('reaches the widest outer layer at the default elevation', () => {
    expect(floatReachInline(floatAt(125))).toBe(30);
  });

  it('follows elevation, across the whole range', () => {
    const low = floatReachInline(floatAt(60))!;
    const high = floatReachInline(floatAt(150))!;
    expect(low).toBeLessThan(30);
    expect(high).toBeGreaterThan(30);
    expect(high).toBe(36);
  });

  it('is the same in dark mode, where only the colour changes', () => {
    expect(floatReachInline(floatAt(125, 'dark'))).toBe(floatReachInline(floatAt(125)));
  });

  it('ignores inset layers and the numbers inside colours', () => {
    expect(floatReachInline('inset 0 2px 1px rgba(255,255,255,.85), 0 3px 7px #0002')).toBe(7); // prismata-allow-literal: parser fixture, not a design value
    expect(floatReachInline('-4px 0 10px 2px rgb(0 0 0 / .3)')).toBe(16); // prismata-allow-literal: parser fixture, not a design value
  });

  /* Nothing is published for a value it cannot read, and the stylesheet's
     fallback keeps the layout the area had. */
  it('returns null for what it cannot read', () => {
    expect(floatReachInline(undefined)).toBeNull();
    expect(floatReachInline('none')).toBeNull();
    expect(floatReachInline('inset 0 2px 1px white')).toBeNull();
  });
});
