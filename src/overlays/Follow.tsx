'use client';

/* A floating part stays with what opened it (d135mf): it moves with its trigger while any of
 * the trigger can be seen, and closes once the trigger has left the view.
 *
 * React Aria places the part on the page, so it already moves with the page. Two things are
 * added here. A trigger inside a scrolling panel moves without the page, and the part is
 * carried by the same distance. And a trigger that has gone, off the window or past the
 * edge of whatever clips it, takes the part with it.
 *
 * Drawn inside the part, as `Arrival` and `Departure` are, because that is where React
 * Aria's contexts say which trigger and which state are its own.
 */
import { useContext, useEffect, useRef, type RefObject } from 'react';
import {
  OverlayTriggerStateContext, PopoverContext, TooltipContext, TooltipTriggerStateContext,
} from 'react-aria-components';

export interface FollowProps {
  /** The part itself. */
  part: RefObject<HTMLElement | null>;
  /** What it stands beside, where that isn't what opened it. */
  trigger?: RefObject<Element | null> | undefined;
}

/** The trigger a context names, whichever way the context is filled. */
function triggerIn(context: unknown): RefObject<Element | null> | undefined {
  return (context as { triggerRef?: RefObject<Element | null> } | null)?.triggerRef;
}

export function Follow({ part, trigger }: FollowProps): null {
  const overlay = useContext(OverlayTriggerStateContext);
  const tip = useContext(TooltipTriggerStateContext);
  const ofPopover = triggerIn(useContext(PopoverContext));
  const ofTooltip = triggerIn(useContext(TooltipContext));
  const beside = trigger ?? (tip ? ofTooltip : ofPopover);
  /* Held in a ref: the state is a new object on every render, and starting again on each
     would forget where the trigger was when the part was placed. */
  const close = useRef<(() => void) | undefined>(undefined);
  close.current = tip ? () => { tip.close(); } : overlay ? () => { overlay.close(); } : undefined;

  useEffect(() => {
    const anchor = beside?.current;
    if (!anchor) return undefined;

    const place = (): { x: number; y: number } => {
      const box = anchor.getBoundingClientRect();
      return { x: box.left + window.scrollX, y: box.top + window.scrollY };
    };
    let start = place();
    const clips = clippersOf(anchor);
    /* A trigger that was never in view is not one that has left it. */
    let seen = isSeen(anchor, clips);

    const moved = (event: Event): void => {
      const scroller = event.target;
      if (scroller instanceof Element) {
        if (!scroller.contains(anchor)) return;
        const now = place();
        if (part.current) part.current.style.translate = `${now.x - start.x}px ${now.y - start.y}px`;
      }
      if (isSeen(anchor, clips)) seen = true;
      else if (seen) close.current?.();
    };
    /* React Aria places the part again when the window changes, from where the trigger is. */
    const again = (): void => {
      part.current?.style.removeProperty('translate');
      start = place();
    };
    document.addEventListener('scroll', moved, { capture: true, passive: true });
    window.addEventListener('resize', again);
    return () => {
      document.removeEventListener('scroll', moved, { capture: true });
      window.removeEventListener('resize', again);
    };
  }, [beside, part]);

  return null;
}

/** Everything the element could scroll out of, short of the window. */
function clippersOf(element: Element): Element[] {
  const found: Element[] = [];
  for (let at = element.parentElement; at && at !== document.body; at = at.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(at);
    if (/auto|scroll|hidden|clip/.test(overflowX + overflowY)) found.push(at);
  }
  return found;
}

/** Whether any of the element shows, in the window and in each of those. */
function isSeen(element: Element, clips: readonly Element[]): boolean {
  let { left, top, right, bottom } = element.getBoundingClientRect();
  const edges = [{ left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }, ...clips.map((one) => one.getBoundingClientRect())];
  for (const edge of edges) {
    left = Math.max(left, edge.left); top = Math.max(top, edge.top);
    right = Math.min(right, edge.right); bottom = Math.min(bottom, edge.bottom);
  }
  /* A context menu's trigger is the point that was pressed, and a point has no size. */
  return right >= left && bottom >= top;
}
