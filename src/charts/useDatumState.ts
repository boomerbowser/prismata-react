'use client';

/* The one datum under the pointer or the keyboard, drawn as the board draws it (build.js
 * datumState): a hovered datum takes the hover face, a focused one the focus ring, and the
 * rest of the chart keeps its strength.
 *
 * It is one layer over the plot, placed on whichever mark has the pointer or the focus,
 * and not a rule in each chart: a gradient and a feathered halo are paints an SVG shape
 * cannot take, and twenty copies would drift. A mark says how it wants to be marked on the
 * part that is drawn, because the mark itself can be a 44px target:
 *
 *   data-datum=""        a face 4 out from the shape, corners of 8
 *   data-datum="2 8"     how far out, and the corner
 *   data-datum="round"   a circle at least 20 across, for a point
 *   data-datum="none"    nothing: the chart marks it itself, as a pie moves its slice
 *
 * It writes to the layer directly. A pointer crossing two hundred points must not render
 * the chart two hundred times.
 */
import { useCallback, useRef, type FocusEvent, type PointerEvent, type RefObject } from 'react';

const POINT = 20;

export interface DatumState {
  layer: RefObject<HTMLSpanElement | null>;
  plotProps: {
    onPointerOver: (event: PointerEvent<HTMLElement>) => void;
    onPointerLeave: () => void;
    onFocus: (event: FocusEvent<HTMLElement>) => void;
    onBlur: () => void;
  };
}

export function useDatumState(): DatumState {
  const layer = useRef<HTMLSpanElement | null>(null);
  const hovered = useRef<Element | null>(null);
  const focused = useRef<Element | null>(null);

  const draw = useCallback((): void => {
    const node = layer.current;
    const plot = node?.parentElement;
    if (!node || !plot) return;
    const mark = focused.current ?? hovered.current;
    const shape = mark?.hasAttribute('data-datum') ? mark : mark?.querySelector<SVGElement>('[data-datum]') ?? mark;
    const how = shape?.getAttribute('data-datum') ?? '';
    if (!mark || !shape || how === 'none') { node.removeAttribute('data-state'); return; }
    const box = shape.getBoundingClientRect();
    const within = plot.getBoundingClientRect();
    let [out = 4, corner = 8] = how === '' || how === 'round' ? [] : how.split(' ').map(Number);
    let width = box.width + 2 * out;
    let height = box.height + 2 * out;
    if (how === 'round') { width = Math.max(POINT, box.width + 8); height = width; corner = width / 2; out = 0; }
    node.style.setProperty('--datum-x', `${box.left + box.width / 2 - within.left - width / 2}px`);
    node.style.setProperty('--datum-y', `${box.top + box.height / 2 - within.top - height / 2}px`);
    node.style.setProperty('--datum-width', `${width}px`);
    node.style.setProperty('--datum-height', `${height}px`);
    node.style.setProperty('--datum-corner', `${corner}px`);
    node.setAttribute('data-state', focused.current ? 'focus' : 'hover');
  }, []);

  const markOf = (target: EventTarget): Element | null => (target as Element).closest?.('[role="graphics-symbol"]') ?? null;

  return {
    layer,
    plotProps: {
      onPointerOver: (event) => { if (event.pointerType === 'touch') return; hovered.current = markOf(event.target); draw(); },
      onPointerLeave: () => { hovered.current = null; draw(); },
      onFocus: (event) => {
        const mark = markOf(event.target);
        focused.current = mark?.matches(':focus-visible') ? mark : null;
        draw();
      },
      onBlur: () => { focused.current = null; draw(); },
    },
  };
}
