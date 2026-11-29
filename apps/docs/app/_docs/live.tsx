'use client';

/* The running parts the pages place by name: the home and block demos, the
 * props playgrounds and the motion card. Component demos are not here: each
 * page loads only its own, through app/_docs/demos.generated.ts. */
import { useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { Button, SegmentedControl, Select, Switch, TextInput } from '@prismata/react';
import motionRecipes from '@prismata/core/motion-recipes';
import { DemoFrame } from '../_site/DemoFrame';
import { EnvScope, useSiteEnv } from '../_site/env';

import Workspace from '../_demos/home/Workspace';
import BlockAuth from '../_demos/blocks/Auth';
import BlockPricing from '../_demos/blocks/Pricing';
import BlockSettings from '../_demos/blocks/Settings';

/* The home and block demos, by their file under app/_demos/. */
const DEMOS: Record<string, ComponentType> = {
  'home/Workspace.tsx': Workspace,
  'blocks/Auth.tsx': BlockAuth,
  'blocks/Pricing.tsx': BlockPricing,
  'blocks/Settings.tsx': BlockSettings,
};

export function Demo({ file }: { file: string }) {
  const D = DEMOS[file];
  if (!D) throw new Error(`No demo registered for app/_demos/${file}`);
  return <D />;
}

/* ------------------------------------------------------------ playgrounds */
function ButtonPlayground() {
  const [variant, setVariant] = useState('primary');
  const [shape, setShape] = useState('pill');
  const [disabled, setDisabled] = useState(false);
  const [label, setLabel] = useState('Save changes');
  const attrs = [
    variant !== 'resin' ? `variant="${variant}"` : '',
    shape !== 'pill' ? `shape="${shape}"` : '',
    disabled ? 'isDisabled' : '',
  ].filter(Boolean).join(' ');
  return (
    <DemoFrame
      id="button-playground"
      title="Playground"
      code={`import { Button } from '@prismata/react';\n\n<Button${attrs ? ` ${attrs}` : ''}>${label}</Button>`}
      minHeight={200}
      codeLines={6}
      configurator={(
        <>
          <Select label="variant" selectedKey={variant} onSelectionChange={(k) => setVariant(String(k))}
            options={['resin', 'primary', 'secondary', 'quiet', 'danger'].map((v) => ({ value: v, label: v }))} />
          <SegmentedControl label="shape" value={shape} onChange={setShape}
            options={['pill', 'card'].map((v) => ({ value: v, label: v }))} />
          <TextInput label="children" value={label} onChange={setLabel} />
          <Switch isSelected={disabled} onChange={setDisabled}>isDisabled</Switch>
        </>
      )}
    >
      <Button variant={variant as never} shape={shape as never} isDisabled={disabled}>{label || ' '}</Button>
    </DemoFrame>
  );
}

const PLAYGROUNDS: Record<string, ComponentType> = { button: ButtonPlayground };

export function Playground({ id }: { id: string }) {
  const P = PLAYGROUNDS[id];
  return P ? <P /> : null;
}

/* ---------------------------------------------------------------- motion */

interface Recipe { id: string; label: string; duration: number; engine: string; reduced: string; spring?: { dampingRatio: number } }
const recipes = (motionRecipes as unknown as { recipes: Recipe[] }).recipes;

/* One motion recipe, played by the component itself at the reader's speed and
   at a quarter of it, both following reduced motion. */
export function MotionCard({ recipeId, marks, specimen }: { recipeId: string; marks: string; specimen: ReactNode }) {
  const recipe = recipes.find((r) => r.id === recipeId);
  const { env } = useSiteEnv();
  const slow = useMemo(() => ({ ...env, motionSpeed: 0.25 }), [env]);
  if (!recipe) return null;
  return (
    <div className="motion-card pr-haze">
      <div className="motion-copy">
        <strong>{recipe.label}</strong>
        <code className="inline">{recipe.id}</code>
        <p>{marks}</p>
        <p className="muted motion-figures">
          {recipe.duration} ms{recipe.spring ? `, damping ratio ${recipe.spring.dampingRatio}` : ''}, played by {recipe.engine}
        </p>
        <p className="muted motion-figures">With reduced motion: {recipe.reduced.replace(/\.$/, '').toLowerCase()}.</p>
      </div>
      <div className="motion-stages">
        <figure>
          <EnvScope env={env} className="motion-stage">{specimen}</EnvScope>
          <figcaption>At your speed ({env.motionSpeed}×)</figcaption>
        </figure>
        <figure>
          <EnvScope env={slow} className="motion-stage">{specimen}</EnvScope>
          <figcaption>At 0.25×, to watch it</figcaption>
        </figure>
      </div>
    </div>
  );
}
