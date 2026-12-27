import type { ReactNode } from 'react';
import { Button } from '@prismata/react';

/* One of Prismata's materials on a piece of the page's own Plastic, as the
 * Surfaces board draws the six. Haze and Stone stand in a Frost frame, because
 * neither ever sits on Plastic. A picture: nothing in it can be reached. */
export type MaterialId = 'plastic' | 'frost' | 'resin' | 'haze' | 'stone' | 'overlay';

const DRAWN: Record<MaterialId, ReactNode> = {
  plastic: null,
  frost: <span className="scene-plate pr-frost" />,
  resin: <span className="scene-plate pr-resin panel" />,
  haze: <span className="scene-plate pr-frost"><span className="scene-haze pr-haze raised" /></span>,
  stone: <span className="scene-plate pr-frost"><span className="scene-stone pr-stone raised" /></span>,
  overlay: <><Button variant="primary">Behind it</Button><span className="scene-overlay pr-overlay" /></>,
};

export function MaterialScene({ id }: { id: MaterialId }) {
  return <div className="tile-ground scene pr-plastic" aria-hidden="true" inert>{DRAWN[id]}</div>;
}

export const MATERIALS: { id: MaterialId; name: string; line: string }[] = [
  { id: 'plastic', name: 'Plastic', line: 'The coloured ground.' },
  { id: 'frost', name: 'Frost', line: 'Holds panels, and diffuses what is behind.' },
  { id: 'resin', name: 'Resin', line: 'What you press.' },
  { id: 'haze', name: 'Haze', line: 'What you read, and what you type into.' },
  { id: 'stone', name: 'Stone', line: 'A backing for small labels.' },
  { id: 'overlay', name: 'Overlay', line: 'Between a dialog and the page.' },
];
