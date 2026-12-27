'use client';

/* The theme panel.
 *
 * One Frost panel holds every choice core carries, for the whole site or for
 * one example. An example's own button points the panel at it. Beside the page
 * it takes the contents list's place; on a narrower window it floats at the
 * page's end, and on a phone it is a sheet over the page, with Prismata's
 * overlay between them. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, Collapse, FocusTrap, IconButton, Scrim, SegmentedControl, Select, Slider, Switch } from '@prismata/react';
import { AXIS_GROUPS, DEFAULT_ENV, PALETTES, brandPalette, changedAxes, useSiteEnv, type Axis, type Env } from './env';
import { Icon } from './Icon';
import { useMedia } from './useMedia';
import { useSheet } from './useSheet';

type Target = { kind: 'site' } | { kind: 'demo'; id: string; label: string };

interface EnvPanelValue {
  open: boolean;
  target: Target;
  setOpen: (open: boolean) => void;
  openFor: (target: Target) => void;
  demoEnv: (id: string) => Env | null;
  setDemoEnv: (id: string, env: Env | null) => void;
}

const Ctx = createContext<EnvPanelValue | null>(null);

export function EnvPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<Target>({ kind: 'site' });
  const [demos, setDemos] = useState<Record<string, Env | null>>({});
  const openFor = useCallback((t: Target) => { setTarget(t); setOpen(true); }, []);
  const value = useMemo<EnvPanelValue>(() => ({
    open, target, setOpen, openFor,
    demoEnv: (id) => demos[id] ?? null,
    setDemoEnv: (id, env) => setDemos((d) => ({ ...d, [id]: env })),
  }), [open, target, demos, openFor]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useEnvPanel = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useEnvPanel outside EnvPanelProvider');
  return v;
};

/* A demo's effective environment: its own when detached, else the site's. */
export function useDemoEnv(id: string): { env: Env; detached: boolean } {
  const { env } = useSiteEnv();
  const { demoEnv } = useEnvPanel();
  const own = demoEnv(id);
  return { env: own ?? env, detached: !!own };
}

const PALETTE_IDS = Object.keys(PALETTES);

/* The palettes, each its own action colour in core's round Resin control. Core
   dips the chosen one and rings it. One tab stop: the arrow keys move and choose,
   as in any radio group. */
function Swatches({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const at = PALETTE_IDS.indexOf(value);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const inline = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const step = { ArrowRight: inline, ArrowLeft: -inline, ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]')];
    const from = Math.max(0, all.indexOf(document.activeElement as HTMLButtonElement));
    const next = (from + step + all.length) % all.length;
    all[next]?.focus();
    onChange(PALETTE_IDS[next]!);
  };
  return (
    <div className="theme-palettes" role="radiogroup" aria-label="Palette" onKeyDown={onKeyDown}>
      {Object.entries(PALETTES).map(([id, p], i) => (
        <button
          key={id} type="button" role="radio" data-swatch="" aria-checked={value === id} aria-label={p.name} title={p.description}
          tabIndex={i === Math.max(0, at) ? 0 : -1}
          className="theme-palette pr-button icon-only quiet"
          style={{ ['--light' as string]: p.modes.light.primary, ['--dark' as string]: p.modes.dark.primary }}
          onClick={() => onChange(id)}
        ><span className="theme-palette-colour" /></button>
      ))}
    </div>
  );
}

/* A brand colour that generates the palette. It says what the generator
   checked, so a reader sees the claim tested rather than asserted. */
function BrandColour({ value, onChange, label, help }: { value: string; onChange: (v: string) => void; label: string; help?: string | undefined }) {
  const palette = brandPalette(value);
  const checks = palette?.checks.length ?? 0;
  return (
    <div className="brand-colour">
      <label className="env-label" htmlFor="env-brand">{label}</label>
      <div className="brand-row">
        <input id="env-brand" type="color" className="brand-input" value={value || PALETTES['prism']?.seed || '#7338ef'} onChange={(e) => onChange(e.target.value)} />
        <span className="brand-hex">{value ? value.toUpperCase() : 'None'}</span>
        {value ? <Button variant="quiet" onPress={() => onChange('')}>Use the palette</Button> : null}
      </div>
      {value && palette ? <p className="env-help">{checks} contrast pairs checked in both modes. All pass.</p> : null}
      {value && !palette ? <p className="env-help">This colour could not be made legible; the named palette is shown.</p> : null}
      {!value && help ? <p className="env-help">{help}</p> : null}
    </div>
  );
}

const optionLabel = (o: string) => (o === 'ltr' ? 'LTR' : o === 'rtl' ? 'RTL' : o[0]!.toUpperCase() + o.slice(1));

/* One choice. The home page's screen shows four of these beside it. */
export function ThemeControl({ axis, env, onChange }: { axis: Axis; env: Env; onChange: (patch: Partial<Env>) => void }) {
  const set = (v: string | number | boolean) => onChange({ [axis.key]: v } as Partial<Env>);
  const options = axis.kind === 'choice' ? axis.options.map((o) => ({ value: o, label: optionLabel(o) })) : [];
  const help = axis.help && axis.kind !== 'brand' ? <p className="env-help">{axis.help}</p> : null;
  switch (axis.kind) {
    case 'palette': return (
      <div className="theme-control">
        <div className="theme-label"><span>{axis.label}</span><span className="theme-value">{env.brand ? 'Your own' : PALETTES[env.palette]?.name}</span></div>
        {/* A colour of the reader's own replaces the named palette, so none is chosen while one is set. */}
        <Swatches value={env.brand ? '' : env.palette} onChange={(v) => onChange({ palette: v, brand: '' })} />
      </div>
    );
    case 'brand': return <BrandColour value={env.brand} onChange={(v) => onChange({ brand: v })} help={axis.help} label={axis.label} />;
    /* More than three options don't fit a segmented control at this width. */
    case 'choice': return (
      <div className="theme-control">
        {options.length > 3
          ? <Select label={axis.label} selectedKey={String(env[axis.key])} onSelectionChange={(k) => set(String(k))} options={options} />
          : <SegmentedControl label={axis.label} value={String(env[axis.key])} onChange={set} options={options} />}
        {help}
      </div>
    );
    case 'range': return (
      <div className="theme-control">
        <Slider label={axis.label} minValue={axis.min} maxValue={axis.max} step={axis.step} value={Number(env[axis.key])} onChange={set}
          {...(axis.format ? { formatOptions: axis.format } : {})} />
        {help}
      </div>
    );
    default: return (
      <div className="theme-control">
        <Switch isSelected={Boolean(env[axis.key])} onChange={set}>{axis.label}</Switch>
        {help}
      </div>
    );
  }
}

function Controls({ env, onChange }: { env: Env; onChange: (patch: Partial<Env>) => void }) {
  const [main, more] = AXIS_GROUPS;
  /* A choice behind the button that is already made is shown: nobody should
     have to look for what changed the page. */
  const hidden = more!.axes.some((a) => env[a.key] !== DEFAULT_ENV[a.key]);
  const [open, setOpen] = useState(hidden);
  return (
    <div className="theme-controls">
      {main!.axes.map((a) => <ThemeControl key={a.key} axis={a} env={env} onChange={onChange} />)}
      <Button variant="quiet" className="theme-wide" aria-expanded={open} aria-controls="theme-more" onPress={() => setOpen(!open)}>
        {open ? 'Fewer choices' : 'More: motion, type, direction'}
      </Button>
      <Collapse id="theme-more" isExpanded={open}>
        <div className="theme-controls">{more!.axes.map((a) => <ThemeControl key={a.key} axis={a} env={env} onChange={onChange} />)}</div>
      </Collapse>
    </div>
  );
}

/* The example nearest the middle of the window, for a reader who asks for "This
   example" from the panel rather than from the example. */
function exampleInView(): Extract<Target, { kind: 'demo' }> | null {
  let best: { el: HTMLElement; off: number } | null = null;
  for (const el of document.querySelectorAll<HTMLElement>('[data-example]')) {
    const r = el.getBoundingClientRect();
    const off = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
    if (r.height && (!best || off < best.off)) best = { el, off };
  }
  return best ? { kind: 'demo', id: best.el.dataset['example']!, label: best.el.dataset['exampleTitle']! } : null;
}

export function ThemePanel() {
  const { open, setOpen, target, openFor, demoEnv, setDemoEnv } = useEnvPanel();
  const site = useSiteEnv();
  const phone = useMedia('(max-width: 720px)');
  const { rendered, ref } = useSheet(open);
  const isDemo = target.kind === 'demo';
  const own = isDemo ? demoEnv(target.id) : null;
  const env = own ?? site.env;
  const change = (patch: Partial<Env>) => (isDemo ? setDemoEnv(target.id, { ...env, ...patch }) : site.set(patch));

  /* The page behind a sheet stays where it is. */
  useEffect(() => {
    if (!open || !phone) return undefined;
    const { style } = document.documentElement;
    style.overflow = 'hidden';
    return () => { style.overflow = ''; };
  }, [open, phone]);

  if (!rendered) return null;
  const panel = (
    <aside
      id="theme-panel" ref={ref as never} tabIndex={-1} className="theme-panel pr-frost pr-scroll-frost" aria-labelledby="theme-title"
      {...(phone ? { role: 'dialog', 'aria-modal': true } : {})}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }}
    >
      <div className="theme-head">
        <h2 id="theme-title" className="theme-title">Theme</h2>
        <IconButton label="Close the theme" icon={<Icon name="close" size={24} />} variant="quiet" onPress={() => setOpen(false)} />
      </div>
      <div className="theme-control">
        <SegmentedControl
          label="Applies to" value={target.kind}
          onChange={(v) => { const to = v === 'site' ? { kind: 'site' as const } : exampleInView(); if (to) openFor(to); }}
          options={[{ value: 'site', label: 'Whole site' }, { value: 'demo', label: 'This example', isDisabled: !isDemo && !document.querySelector('[data-example]') }]}
        />
        {isDemo ? <p className="env-help">{own ? `${target.label} has its own theme.` : `${target.label} follows the site until you change something.`}</p> : null}
      </div>
      <Controls key={isDemo ? target.id : 'site'} env={env} onChange={change} />
      <Button className="theme-wide" isDisabled={isDemo ? !own : !changedAxes(env).length} onPress={() => (isDemo ? setDemoEnv(target.id, null) : site.reset())}>
        {isDemo ? 'Follow the site again' : 'Back to Prismata’s defaults'}
      </Button>
    </aside>
  );
  if (!phone) return panel;
  return (
    <>
      <div className="theme-over" onClick={() => setOpen(false)}><Scrim /></div>
      <FocusTrap isActive={open} autoFocus={false} restoreFocus={false}>{panel}</FocusTrap>
    </>
  );
}
