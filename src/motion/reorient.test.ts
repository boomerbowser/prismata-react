import { describe, expect, it } from 'vitest';
import { getRecipe, reorientRecipe } from './useMotion.js';

const drawerIn = getRecipe('drawer-in')!;
const transforms = (recipe: typeof drawerIn) => recipe.keyframes.map((frame) => frame.transform);

describe('reorientRecipe', () => {
  /* The authored recipe runs in one direction, written with physical transforms.
     Every test below depends on this, so it is checked here: if Prismata
     reauthors `drawer-in`, this test fails first. */
  it('starts from a recipe that arrives from the right', () => {
    expect(transforms(drawerIn)[0]).toContain('translateX(105%)');
    expect(transforms(drawerIn)[0]).toContain('rotateY(-24deg)'); /* R-42: twice 3.x's 12deg */
  });

  it('returns the recipe untouched when asked for nothing', () => {
    expect(reorientRecipe(drawerIn, {})).toBe(drawerIn);
  });

  it('mirrors the inline axis', () => {
    const mirrored = transforms(reorientRecipe(drawerIn, { mirrorInline: true }));
    expect(mirrored[0]).toContain('translateX(-105%)');
    expect(mirrored[0]).toContain('rotateY(24deg)');
    /* The overshoot frame flips with the rest of the movement: the panel that
       overshot 8px to the left now overshoots 8px to the right. The expected
       value is derived from the authored recipe, so the test checks mirroring
       without copying Prismata's numbers. */
    const authored = transforms(drawerIn)[1] ?? '';
    const signFlipped = authored
      .replace(/translateX\((-?)([^)]*)\)/, (_m, sign: string, v: string) => `translateX(${sign ? '' : '-'}${v})`)
      .replace(/rotateY\((-?)([^)]*)\)/, (_m, sign: string, v: string) => `rotateY(${sign ? '' : '-'}${v})`);
    expect(mirrored[1]).toBe(signFlipped);
  });

  it('mirrors back to the original when applied twice', () => {
    const there = reorientRecipe(drawerIn, { mirrorInline: true });
    const back = reorientRecipe(there, { mirrorInline: true });
    expect(transforms(back)).toEqual(transforms(drawerIn));
  });

  /* The sign flip on the rotation is the axis change: a positive rotation about
     Y and a positive rotation about X tip a panel toward opposite corners. */
  it('turns the movement onto the block axis', () => {
    const block = transforms(reorientRecipe(drawerIn, { toBlockAxis: true }));
    expect(block[0]).toContain('translateY(105%)');
    expect(block[0]).toContain('rotateX(24deg)');
    expect(block[0]).not.toContain('translateX');
    expect(block[0]).not.toContain('rotateY');
  });

  it('turns onto the block axis and back the other way together', () => {
    const block = transforms(reorientRecipe(drawerIn, { toBlockAxis: true, mirrorInline: true }));
    expect(block[0]).toContain('translateY(-105%)');
    expect(block[0]).toContain('rotateX(-24deg)');
  });

  /* Physics, offsets and everything that is not a direction are carried through.
     Reorienting changes only geometry, so there is never a second copy of the
     movement with its own spring. */
  it('carries the spring, the duration and the offsets through untouched', () => {
    const turned = reorientRecipe(drawerIn, { toBlockAxis: true, mirrorInline: true });
    expect(turned.spring).toEqual(drawerIn.spring);
    expect(turned.duration).toBe(drawerIn.duration);
    expect(turned.keyframes.map((frame) => frame.offset))
      .toEqual(drawerIn.keyframes.map((frame) => frame.offset));
  });

  /* Compared with the authored recipe instead of a number, because the
     perspective value belongs to Prismata and should not be copied here. */
  it('leaves perspective and every other transform function alone', () => {
    const authored = transforms(drawerIn);
    const turned = transforms(reorientRecipe(drawerIn, { mirrorInline: true }));
    const perspective = (value: string | undefined) => /perspective\([^)]*\)/.exec(value ?? '')?.[0];
    turned.forEach((frame, index) => {
      expect(perspective(frame)).toBe(perspective(authored[index]));
      expect(perspective(frame)).toBeDefined();
    });
  });

  it('leaves a recipe with no transforms alone', () => {
    const accordion = getRecipe('accordion-in')!;
    expect(reorientRecipe(accordion, { mirrorInline: true, toBlockAxis: true }).keyframes)
      .toEqual(accordion.keyframes);
  });

  /* `mark-in` reveals a data mark from its bottom edge. A bar below zero has its
     baseline at the top, so the reveal is turned over: the same distance in the
     same time, from the other block edge. */
  it('turns a clip reveal over, so a mark below its baseline grows downward', () => {
    const markIn = getRecipe('mark-in')!;
    const clips = (recipe: typeof markIn) => recipe.keyframes.map((frame) => frame.clipPath);
    expect(clips(markIn)[0]).toBe('inset(100% 0 0 0)');
    const down = reorientRecipe(markIn, { mirrorBlock: true });
    expect(clips(down)[0]).toBe('inset(0 0 100% 0)');
    expect(clips(down).at(-1)).toBe('inset(0 0 0 0)');
    expect(clips(reorientRecipe(down, { mirrorBlock: true }))).toEqual(clips(markIn));
    expect(down.spring).toEqual(markIn.spring);
  });

  it('keeps the rounding of a clip it turns over, and reads the shorthand', () => {
    const accordion = getRecipe('accordion-in')!;
    const over = reorientRecipe(accordion, { mirrorBlock: true });
    expect(over.keyframes[0]?.clipPath).toBe('inset(100% 0 0 0 round 24px)'); // prismata-allow-literal: a recipe's value, under test
  });
});
