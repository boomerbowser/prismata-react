import { describe, expect, it } from 'vitest';
import { prismataStateFor, prismataStateProps } from './state.js';

describe('prismataStateFor', () => {
  /* Core's stylesheet draws the selected tint on [data-prismata-state=selected];
     stateFamilyFor() answers `dipped` for these, which would lose the tint. */
  it('writes selected for the selection states core tints', () => {
    expect(prismataStateFor('chip', 'selected')).toBe('selected');
    expect(prismataStateFor('checkbox', 'checked')).toBe('selected');
    expect(prismataStateFor('switch', 'on')).toBe('selected');
    expect(prismataStateFor('pagination', 'current')).toBe('selected');
  });

  it('writes the family for every other state the material draws', () => {
    expect(prismataStateFor('button', 'hover')).toBe('convex');
    expect(prismataStateFor('button', 'pressed')).toBe('dipped');
    expect(prismataStateFor('select', 'open')).toBe('dipped');
    expect(prismataStateFor('button', 'loading')).toBe('held');
    expect(prismataStateFor('button', 'disabled')).toBe('quiet');
  });

  it('leaves signal, focus and content to the DOM', () => {
    expect(prismataStateFor('button', 'focus')).toBeUndefined();
    expect(prismataStateFor('select', 'invalid')).toBeUndefined();
    expect(prismataStateFor('select', 'filled')).toBeUndefined();
  });
});

describe('prismataStateProps', () => {
  it('writes the attribute only when a state is asked for', () => {
    expect(prismataStateProps('lift')).toEqual({ 'data-prismata-state': 'lift' });
    expect(prismataStateProps(undefined)).toEqual({});
  });
});
