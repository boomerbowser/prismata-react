'use client';

/* The environment sidebar.
 *
 * One collapsible, scrollable sidebar on the right edge holds every axis
 * (Meridian's answer to open question 1). It has a target: the whole site, or
 * one demo. A demo's "Environment" button retargets it, which is how every demo
 * offers all seventeen controls without showing any until asked. Below 1280px it
 * overlays the page. */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Button, Collapse, IconButton, SegmentedControl, Select, Slider, Switch } from '@prismata/react';
import { AXIS_COUNT, AXIS_GROUPS, DEFAULT_ENV, PALETTES, brandPalette, changedAxes, useSiteEnv, type Env } from './env';
import { Icon } from './Icon';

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

function Swatches({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Product palette">
      {Object.entries(PALETTES).map(([id, p]) => (
        <button
          key={id}
          type="button"
          title={`${p.name}: ${p.description}`}
          role="radio"
          aria-checked={value === id}
          aria-label={p.name}
          className="swatch pr-bare"
          style={{ ['--a' as string]: p.seed, ['--b' as string]: p.companion, ['--c' as string]: p.glow }}
          onClick={() => onChange(id)}
        />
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

export function EnvControls({ env, onChange, compact = false, only }: {
  env: Env; onChange: (patch: Partial<Env>) => void; compact?: boolean; only?: (keyof Env)[];
}) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ theme: true, material: true, layout: !compact, motion: !compact });
  return (
    <div className="env-controls">
      {AXIS_GROUPS.map((g) => {
        const axes = only ? g.axes.filter((a) => only.includes(a.key)) : g.axes;
        if (!axes.length) return null;
        const isOpen = only ? true : openGroups[g.id] ?? true;
        const changed = axes.filter((a) => env[a.key] !== DEFAULT_ENV[a.key]).length;
        return (
          <section key={g.id} className="env-group">
            {only ? null : (
              <button
                type="button"
                className="env-group-head pr-bare"
                aria-expanded={isOpen}
                aria-controls={`env-${g.id}`}
                onClick={() => setOpenGroups((o) => ({ ...o, [g.id]: !isOpen }))}
              >
                <span>{g.label}</span>
                <span className="env-group-meta">
                  {changed ? <span className="dot-count">{changed} changed</span> : <span className="muted">{axes.length}</span>}
                  <Icon name="chevron-up" size={16} className={isOpen ? undefined : 'turned'} />
                </span>
              </button>
            )}
            <Collapse id={`env-${g.id}`} isExpanded={isOpen}>
              <div className="env-axes">
                {axes.map((a) => {
                  if (a.kind === 'palette') return (
                    <div key={a.key} className="env-axis">
                      <span className="env-label">{a.label}</span>
                      {/* A brand colour replaces the named palette, so no swatch is selected while one is set. */}
                      <Swatches value={env.brand ? '' : String(env.palette)} onChange={(v) => onChange({ palette: v, brand: '' })} />
                    </div>
                  );
                  if (a.kind === 'brand') return (
                    <div key={a.key} className="env-axis">
                      <BrandColour value={env.brand} onChange={(v) => onChange({ brand: v })} help={compact ? undefined : a.help} label={a.label} />
                    </div>
                  );
                  /* More than three options do not fit a segmented control in a
                     300px sidebar (measured: five ran 175px past its edge). */
                  if (a.kind === 'choice' && a.options.length > 3) return (
                    <div key={a.key} className="env-axis">
                      <Select
                        label={a.label}
                        selectedKey={String(env[a.key])}
                        onSelectionChange={(k) => onChange({ [a.key]: String(k) } as Partial<Env>)}
                        options={a.options.map((o) => ({ value: o, label: optionLabel(o) }))}
                      />
                      {a.help && !compact ? <p className="env-help">{a.help}</p> : null}
                    </div>
                  );
                  if (a.kind === 'choice') return (
                    <div key={a.key} className="env-axis">
                      <SegmentedControl
                        label={a.label}
                        value={String(env[a.key])}
                        onChange={(v) => onChange({ [a.key]: v } as Partial<Env>)}
                        options={a.options.map((o) => ({ value: o, label: optionLabel(o) }))}
                        {...(a.help && !compact ? { description: a.help } : {})}
                      />
                    </div>
                  );
                  if (a.kind === 'range') return (
                    <div key={a.key} className="env-axis">
                      <Slider
                        label={a.label}
                        minValue={a.min}
                        maxValue={a.max}
                        step={a.step}
                        value={Number(env[a.key])}
                        onChange={(v) => onChange({ [a.key]: v } as Partial<Env>)}
                        valueText={(v) => `${a.unit === '×' ? v.toFixed(2) : v}${a.unit ?? ''}`}
                      />
                      {a.help && !compact ? <p className="env-help">{a.help}</p> : null}
                    </div>
                  );
                  return (
                    <div key={a.key} className="env-axis">
                      <Switch isSelected={Boolean(env[a.key])} onChange={(v) => onChange({ [a.key]: v } as Partial<Env>)}>{a.label}</Switch>
                      {a.help && !compact ? <p className="env-help">{a.help}</p> : null}
                    </div>
                  );
                })}
              </div>
            </Collapse>
          </section>
        );
      })}
    </div>
  );
}

export function EnvSidebar() {
  const { open, setOpen, target, openFor, demoEnv, setDemoEnv } = useEnvPanel();
  const site = useSiteEnv();
  const isDemo = target.kind === 'demo';
  const own = isDemo ? demoEnv(target.id) : null;
  const env = isDemo ? own ?? site.env : site.env;
  const change = (patch: Partial<Env>) => {
    if (isDemo) setDemoEnv(target.id, { ...env, ...patch });
    else site.set(patch);
  };
  const changed = changedAxes(env).length;

  return (
    <aside id="env-sidebar" className="env-sidebar pr-frost pane" aria-label="Environment" data-open={open} hidden={!open || undefined}>
      <div className="env-head">
        <h2 className="env-title">{isDemo ? `${target.label} environment` : 'Site environment'}</h2>
        <IconButton label="Close environment" icon={<Icon name="close" />} variant="quiet" onPress={() => setOpen(false)} />
      </div>
      <div className="env-target">
        <SegmentedControl
          label="Applies to"
          labelHidden
          value={target.kind}
          onChange={(v) => { if (v === 'site') openFor({ kind: 'site' }); }}
          options={[{ value: 'site', label: 'Whole site' }, { value: 'demo', label: 'This demo', isDisabled: !isDemo }]}
        />
        <p className="env-help">
          {isDemo
            ? own ? 'This demo has its own environment. The rest of the page is unaffected.' : 'Following the site. Change any control to give this demo its own.'
            : 'Themes the site and every demo that follows it. Open a demo’s environment to change it alone.'}
        </p>
      </div>
      <div className="env-scroll pr-scroll-frost">
        <EnvControls env={env} onChange={change} />
      </div>
      <div className="env-foot">
        <span className="muted">{changed ? `${changed} of ${AXIS_COUNT} changed` : 'Prismata defaults'}</span>
        {isDemo && own
          ? <Button variant="quiet" onPress={() => setDemoEnv(target.id, null)}>Follow site</Button>
          : <Button variant="quiet" isDisabled={!changed} onPress={() => (isDemo ? setDemoEnv(target.id, null) : site.reset())}>Reset</Button>}
      </div>
    </aside>
  );
}
