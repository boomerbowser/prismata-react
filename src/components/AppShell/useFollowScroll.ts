'use client';

/* A bar that condenses by following the scroll (core `follows`, d154x6).
 *
 * It has no duration and no curve: it loses a point of height for each point scrolled, so
 * it neither lags behind the scroll nor runs ahead of it. The amount goes to the
 * stylesheet as `--pr-app-bar-condensed`, 0 to 1, straight from the scroll event. Only
 * the named state, which changes three times in a whole scroll, goes through React.
 *
 * A view that hardly scrolls is left at rest. In a shell the content grows by what the
 * bar gives up, which could take away the very scroll that condensed it. */
import { useEffect, useState, type RefObject } from 'react';
import { usePrismataTheme } from '../../theme/PrismataProvider.js';
import { useShellScroll } from './scrollContext.js';

export type FollowedState = 'at-rest' | 'scrolled' | 'condensed';

/** `travel` is how far the bar condenses, in px, read when it is laid out. */
export function useFollowScroll(bar: RefObject<HTMLElement | null>, travel: (bar: HTMLElement) => number, isCondensed: boolean): FollowedState {
  const [state, setState] = useState<FollowedState>(isCondensed ? 'condensed' : 'at-rest');
  const shell = useShellScroll();
  const { reduceMotion } = usePrismataTheme();

  /* Not a layout effect: those run from the leaves up, so a bar in a shell would look for
     the region it scrolls with before the shell had one. */
  useEffect(() => {
    const element = bar.current;
    if (!element) return undefined;
    const say = (amount: number, scrolled: boolean): void => {
      element.style.setProperty('--pr-app-bar-condensed', String(amount));
      setState(amount === 1 ? 'condensed' : scrolled ? 'scrolled' : 'at-rest');
    };
    if (isCondensed) { say(1, false); return undefined; }

    const region = shell?.current ?? null;
    const page = document.documentElement;
    let given = 0;
    const read = (): void => {
      const distance = travel(element);
      const top = Math.max(0, region ? region.scrollTop : window.scrollY);
      /* What there would be to scroll with the bar at rest. On a page the bar's margin keeps
         its room, so that never changes; a shell's content grows by what the bar gave up. */
      const room = region ? region.scrollHeight - region.clientHeight + given * distance : page.scrollHeight - page.clientHeight;
      if (distance <= 0 || room < distance * 2) given = 0;
      else if (reduceMotion) given = top >= distance ? 1 : 0;
      else given = Math.min(1, top / distance);
      say(given, top > 0);
    };
    read();
    const target: HTMLElement | Window = region ?? window;
    target.addEventListener('scroll', read, { passive: true });
    return () => { target.removeEventListener('scroll', read); };
  }, [bar, travel, isCondensed, shell, reduceMotion]);

  return state;
}
