'use client';

/* A surface's specimen: the class worn by a block on Plastic, in the reader's
 * environment, switchable between the base and each variant, and between full
 * and opaque rendering. */
import { useState, type ReactNode } from 'react';
import { SegmentedControl } from '@prismata/react';
import { EnvScope, useSiteEnv } from '../_site/env';

const classesOf = (selector: string | null) => (selector && /^(\.[\w-]+)+$/.test(selector) ? selector.split('.').filter(Boolean).join(' ') : null);

/* The element a selector styles. Core coats Resin controls on the element
   (`button`, `a.pr-button`), so a `div` wearing `.pr-button` would show the
   geometry without the material. A specimen is a picture, not a control: it
   is hidden from assistive technology and out of the tab order. */
function Specimen({ selector }: { selector: string }) {
  const cls = classesOf(selector);
  const shown = { 'aria-hidden': true as const, tabIndex: -1 };
  if (selector === 'button') return <button type="button" className="specimen" {...shown}>{selector}</button>;
  if (selector === 'a') return <a className="specimen pr-button" {...shown}>{selector}</a>;
  if (!cls) return null;
  if (/\bpr-button\b/.test(cls)) return <button type="button" className={`specimen ${cls}`} {...shown}>{selector}</button>;
  return <div className={`specimen ${cls}`}>{selector}</div>;
}

export function SurfaceSpecimen({ name, base, variants }: { name: string; base: string | null; variants: string[] }) {
  const { env } = useSiteEnv();
  const [selected, setSelected] = useState<string>(base ?? '');
  const [render, setRender] = useState('full');
  const drawn = Specimen({ selector: selected });
  const label = (s: string): ReactNode => <span className="ltr">{s.replace(base ?? '', '') || 'base'}</span>;
  return (
    <figure className="demo" aria-label={`${name} specimen`}>
      <figcaption className="demo-bar">
        {variants.length ? (
          <SegmentedControl label="Selector" labelHidden value={selected} onChange={setSelected}
            options={[base ?? '', ...variants].map((s) => ({ value: s, label: label(s) }))} />
        ) : <span className="demo-title">Specimen</span>}
        <span className="demo-tools">
          <SegmentedControl label="Rendering" labelHidden value={render} onChange={setRender}
            options={[{ value: 'full', label: 'Full' }, { value: 'opaque', label: 'Opaque' }]} />
        </span>
      </figcaption>
      <EnvScope env={{ ...env, effects: render === 'opaque' ? 'opaque' : env.effects }} className="specimen-stage">
        <span className="specimen-band" aria-hidden="true" />
        {drawn ?? <p className="specimen-note pr-haze">{name} is applied by element ({selected}), not by a class, so it has no free-standing specimen.</p>}
      </EnvScope>
    </figure>
  );
}
