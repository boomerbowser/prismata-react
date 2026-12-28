'use client';

/* What a part is standing on, so it brings a frame only where there is none.
 *
 * Haze never stands without a frame and a frame never holds another (R-9, R-10). A part
 * that draws its own on the page is given one by whatever holds it, and draws only its
 * fill there: flat in Resin and raised in Frost, as the boards have it. On a fill that is
 * already Haze it draws nothing and only sets its words out. */
import { createContext, useContext } from 'react';

export type FramePlaceName = 'page' | 'resin' | 'frost' | 'fill';

export const FramePlace = createContext<FramePlaceName>('page');

/** Whether to draw a frame, and the classes of the Haze fill to draw in it. `own` is the
 *  fill the part wears on the page. */
export function useFramePlace(own: string): { place: FramePlaceName; isFramed: boolean; fill: string | undefined } {
  const place = useContext(FramePlace);
  return {
    place,
    isFramed: place === 'page',
    fill: place === 'fill' ? undefined : place === 'page' ? own : place === 'frost' ? 'pr-haze raised' : 'pr-haze',
  };
}
