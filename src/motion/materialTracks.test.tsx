/* c66uh: no animation may move an element with a still edge. jsdom draws nothing,
   so this holds the wiring: every recipe core gives a material to asks the browser
   for those frames when it plays. `verify:behaviour` watches the pixels' side. */
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import motionRecipes from '@prismata/core/motion-recipes' with { type: 'json' };
import { renderWithPrismata } from '../test/render.js';
import { restingOn, surfaceOf } from './materialTracks.js';
import { useMotion } from './useMotion.js';

const bending = motionRecipes.recipes.filter((recipe) => !recipe.loop && (recipe.tracks?.bend || recipe.tracks?.depth));
let played: { on: Element; frames: Keyframe[]; pseudo: string | undefined }[] = [];
let play: (name: string) => Promise<void> = async () => undefined;

function Surface(): React.JSX.Element {
  const [scope, start] = useMotion();
  play = start;
  return <div ref={scope as never} className="pr-resin" data-testid="surface">Words</div>;
}

describe('the material moves with the movement', () => {
  const native = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');
  beforeEach(() => {
    played = [];
    Element.prototype.animate = vi.fn(function animate(this: Element, frames: Keyframe[], timing: KeyframeAnimationOptions) {
      played.push({ on: this, frames, pseudo: timing.pseudoElement ?? undefined });
      return { cancel: vi.fn(), finished: Promise.resolve(), onfinish: null } as unknown as Animation;
    }) as never;
  });
  afterEach(() => { if (native) Object.defineProperty(Element.prototype, 'animate', native); else delete (Element.prototype as { animate?: unknown }).animate; });

  it('has recipes to hold', () => { expect(bending.length).toBeGreaterThan(40); });

  it.each(bending.map((recipe) => recipe.id))('%s plays a shadow for each of its keyframes', (id) => {
    renderWithPrismata(<Surface />);
    act(() => { void play(id); });
    const shadow = played.find((one) => Array.isArray(one.frames) && one.frames.some((frame) => 'boxShadow' in frame));
    expect(shadow, `${id} moved, and its edge stood still`).toBeDefined();
    expect(shadow?.frames).toHaveLength(bending.find((recipe) => recipe.id === id)!.keyframes.length);
  });

  it('plays nothing under reduced motion', () => {
    renderWithPrismata(<Surface />, { theme: { reduceMotion: true } });
    act(() => { void play('press'); });
    expect(played).toHaveLength(0);
  });

  it('finds the surface inside a box around it, and leaves plain text alone', () => {
    const { container } = renderWithPrismata(<><div data-testid="box"><div className="pr-resin">Row</div></div><p>Words</p></>);
    const recipe = bending.find((one) => one.id === 'list-in')!;
    expect(surfaceOf(container.querySelector<HTMLElement>('[data-testid=box]')!, recipe)?.element.className).toBe('pr-resin');
    expect(surfaceOf(container.querySelector('p')!, recipe)).toBeNull();
  });

  it('settles an arrival on the surface itself, and leaves from it', () => {
    const depth = (id: string): unknown => restingOn(bending.find((one) => one.id === id)! as never).tracks?.depth;
    expect(depth('toast-in')).toEqual(['flat', 'rest']);
    expect(depth('drawer-in')).toEqual(['flat', 'float', 'rest']);
    expect(depth('menu-out')).toEqual(['rest', 'content', 'flat']);
    expect(depth('reorder')).toEqual(['rest', 'content', 'rest']);
  });
});
