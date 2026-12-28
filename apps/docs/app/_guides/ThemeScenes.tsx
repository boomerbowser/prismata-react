'use client';

/* The palettes and the overlays, each drawn live on a piece of its own ground
 * (design/docs-site, the Guide board). They are pictures: nothing in them can
 * be reached, and each one's name is text beside it. A palette's provider sets
 * the palette and nothing else, so a scene keeps the reader's own mode. */
import { Button, PrismataProvider, prismataChoices } from '@prismata/react';
import { PALETTES } from '../_site/env';

export function PaletteScenes() {
  return (
    <ul className="theme-scenes palette-scenes pr-frost">
      {Object.entries(PALETTES).map(([id, p]) => (
        <li key={id}>
          <PrismataProvider palette={id as never} className="theme-scene pr-plastic">
            <div aria-hidden="true" inert><Button variant="primary">Button</Button></div>
            <span className="theme-scene-name">{p.name}</span>
          </PrismataProvider>
        </li>
      ))}
    </ul>
  );
}

export function OverlayScenes() {
  return (
    <ul className="theme-scenes overlay-scenes pr-frost">
      {prismataChoices.overlay.map((id) => (
        <li key={id} className="theme-scene pr-plastic">
          <div aria-hidden="true" inert><Button variant="primary">Page</Button></div>
          <span className="scene-overlay pr-overlay" data-prismata-overlay={id} aria-hidden="true" />
          <span className="theme-scene-name">{id.charAt(0).toUpperCase() + id.slice(1)}</span>
        </li>
      ))}
    </ul>
  );
}
