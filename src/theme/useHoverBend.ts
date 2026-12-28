'use client';

/* The convex face a shell takes under the pointer (HP-1, Meridian, 28 December 2026).
 *
 * Core paints it on the part its map names when `data-prismata-state` says `convex`, so
 * this only says when. React Aria's hover is used and not `:hover`: a phone leaves `:hover`
 * on whatever was tapped last.
 *
 * Focus comes first. The ring and the convex face are both shadows of the same shell, so a
 * field somebody is typing in keeps its ring with the pointer over it. A field that is
 * disabled or read-only has nothing to answer with, and stays as it is.
 */
import { useCallback, useState, type DOMAttributes, type FocusEvent } from 'react';
import { useHover } from 'react-aria';

const OFF = '[data-disabled], fieldset:disabled';
const HELD = ':is(input, select, textarea, button):disabled, :is(input, textarea)[readonly]';

type Heard = 'onFocus' | 'onBlur' | 'onPointerEnter' | 'onPointerLeave' | 'onMouseEnter' | 'onMouseLeave' | 'onTouchStart';

export interface HoverBend {
  /** `convex` while the pointer is over the part and nothing outranks it. */
  bend: 'convex' | undefined;
  /** Spread onto the part. */
  bendProps: Pick<DOMAttributes<HTMLElement>, Heard>;
}

export function useHoverBend({ isDisabled = false }: { isDisabled?: boolean } = {}): HoverBend {
  const [over, setOver] = useState(false);
  const [ringed, setRinged] = useState(false);
  const { hoverProps } = useHover({
    isDisabled,
    onHoverStart: (event) => {
      const part = event.target as HTMLElement;
      setOver(part.closest(OFF) === null && part.querySelector(HELD) === null);
    },
    onHoverEnd: () => { setOver(false); },
  });
  const onFocus = useCallback((event: FocusEvent<HTMLElement>) => { setRinged(event.target.matches(':focus-visible')); }, []);
  const onBlur = useCallback(() => { setRinged(false); }, []);
  return {
    bend: over && !ringed && !isDisabled ? 'convex' : undefined,
    bendProps: { ...(hoverProps as Pick<DOMAttributes<HTMLElement>, Heard>), onFocus, onBlur },
  };
}
