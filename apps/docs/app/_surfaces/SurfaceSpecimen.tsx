'use client';

/* A surface worn by an empty block on the page's own ground, switchable between
 * the base and each variant, and between full and opaque rendering. */
import { useState } from 'react';
import { Button, SegmentedControl, Select } from '@prismata/react';
import { EnvScope } from '../_site/env';
import { useDemoEnv } from '../_site/EnvPanel';
import { ExamplePanel, ThemeThis } from '../_site/DemoFrame';

const classesOf = (selector: string | null) => (selector && /^(\.[\w-]+)+$/.test(selector) ? selector.split('.').filter(Boolean).join(' ') : null);

/* The element a selector styles. Core coats Resin controls on the element
   (`button`, `a.pr-button`), so a `div` wearing `.pr-button` would show the
   geometry without the material. A specimen is a picture, not a control: it
   is hidden from assistive technology and out of the tab order. */
function Specimen({ selector }: { selector: string }) {
  const cls = classesOf(selector);
  const shown = { 'aria-hidden': true as const, tabIndex: -1 };
  const type = /^input.*type=(checkbox|range|file)/.exec(selector)?.[1] ?? (selector.startsWith('input') ? 'checkbox' : null);
  if (type) return <input type={type} {...(selector.includes('role=switch') ? { role: 'switch' } : {})} {...(type === 'range' ? {} : { defaultChecked: type === 'checkbox' })} {...shown} />;
  if (selector === 'button') return <button type="button" className="specimen" {...shown}>{selector}</button>;
  if (selector === 'a' || selector === 'a.pr-button') return <a className="specimen pr-button" {...shown}>{selector}</a>;
  if (!cls) return null;
  if (/\bpr-button\b/.test(cls)) return <button type="button" className={`specimen ${cls}`} {...shown}>{selector}</button>;
  /* An overlay covers what is behind it, so something has to be. */
  if (/\bpr-(overlay|mirage)\b/.test(cls)) return <><div aria-hidden="true" inert><Button variant="primary">Behind it</Button></div><div className={`scene-overlay ${cls}`} aria-hidden="true" /></>;
  return <div className={`specimen ${cls}`}>{/\bpr-choice\b/.test(cls) ? null : selector}</div>;
}

/* What sits on a panel rather than on the ground (c9ob, and core's stacking):
   anything whose own back is Haze or Stone, and the controls with no back. */
const frames = (materials: string[], selector: string) =>
  /^(Haze|Stone)/.test(materials[0] ?? '') || /pr-(nav-item|bare|drag-handle|dialog-reading|dialog-body|table(?!-scroll)|dock-inner)\b/.test(selector);

export function SurfaceSpecimen({ id, name, materials, base, variants }: { id: string; name: string; materials: string[]; base: string | null; variants: string[] }) {
  const { env, detached } = useDemoEnv(`surface-${id}`);
  const [selected, setSelected] = useState<string>(base ?? '');
  const [render, setRender] = useState('full');
  const drawn = Specimen({ selector: selected });
  const options = [base ?? '', ...variants].map((s) => ({ value: s, label: s }));
  const framed = frames(materials, selected) || !drawn;
  const inside = drawn ?? <p className="specimen-note">The browser draws this part, so it has no picture of its own here.</p>;
  const shown = framed ? <div className="specimen-frame pr-frost">{inside}</div> : inside;
  const own = detached || render === 'opaque';
  return (
    <ExamplePanel id={`surface-${id}`} title={`${name} specimen`}>
      <div className="example-bar">
        <div className="specimen-choices">
          {variants.length ? <Select label="Selector" selectedKey={selected} onSelectionChange={(k) => setSelected(String(k))} options={options} /> : null}
          <SegmentedControl label="Effects" value={render} onChange={setRender} options={[{ value: 'full', label: 'Full' }, { value: 'opaque', label: 'Opaque' }]} />
        </div>
        <ThemeThis id={`surface-${id}`} title={`the ${name} specimen`} />
      </div>
      {own
        ? <EnvScope env={{ ...env, effects: render === 'opaque' ? 'opaque' : env.effects }} className="example-ground specimen-ground align-center">{shown}</EnvScope>
        : <div className={`example-ground specimen-ground align-center ${env.ground === 'canvas' ? 'on-canvas' : 'pr-plastic'}`}>{shown}</div>}
    </ExamplePanel>
  );
}
