import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { prismataStateFor, prismataStateProps } from './state.js';

const require = createRequire(import.meta.url);
const coreCss = readFileSync(require.resolve('@prismata/core/css'), 'utf8');
const modelDir = dirname(require.resolve('@prismata/core/components/actions.json'));

interface ModelComponent { id: string; states: Record<string, unknown> }
const components: ModelComponent[] = readdirSync(modelDir)
  .filter((file) => file.endsWith('.json') && file !== 'index.json' && file !== 'patterns.json')
  .flatMap((file) => (JSON.parse(readFileSync(join(modelDir, file), 'utf8')) as { components: ModelComponent[] }).components);

describe('prismataStateFor', () => {
  /* The check that is not circular: every value the helper writes, for every
     state in core's component model, is one core's stylesheet draws. */
  it('writes only values core draws as data-prismata-state, for every state in the model', () => {
    const drawn = new Set([...coreCss.matchAll(/data-prismata-state=([a-z-]+)/g)].map((match) => match[1]));
    const written = new Set<string>();
    for (const component of components) {
      for (const name of Object.keys(component.states)) {
        const value = prismataStateFor(component.id, name);
        if (value) written.add(value);
      }
    }
    expect(components.length).toBe(284);
    for (const value of written) expect(drawn, `core draws no [data-prismata-state=${value}]`).toContain(value);
  });

  /* stateFamilyFor() answers `dipped` for these; core's selected tint keys on `selected`. */
  it('writes selected for the selection states core tints', () => {
    expect(prismataStateFor('chip', 'selected')).toBe('selected');
    expect(prismataStateFor('checkbox', 'checked')).toBe('selected');
    expect(prismataStateFor('switch', 'on')).toBe('selected');
  });

  it("keeps a component's own override: a menu's checked item and a file input's file change content only", () => {
    expect(prismataStateFor('menu', 'checked-item')).toBeUndefined();
    expect(prismataStateFor('file-input', 'selected')).toBeUndefined();
  });

  it('writes the family for every other state the material draws', () => {
    expect(prismataStateFor('button', 'hover')).toBe('convex');
    expect(prismataStateFor('button', 'pressed')).toBe('dipped');
    expect(prismataStateFor('select', 'open')).toBe('dipped');
    expect(prismataStateFor('button', 'loading')).toBe('held');
    expect(prismataStateFor('button', 'disabled')).toBe('quiet');
    expect(prismataStateFor('button', 'focus')).toBe('focus');
  });

  it('leaves current, signal and content to the DOM', () => {
    expect(prismataStateFor('pagination', 'current')).toBeUndefined();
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
