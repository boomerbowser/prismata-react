'use client';

/* The running parts of the authored component pages: every demo, the props
 * playgrounds and the motion specimens. The pages themselves are server
 * components (app/components/[id]/page.tsx); they place these by name. */
import { useMemo, useState, type ComponentType } from 'react';
import { Button, Radio, RadioGroup, SegmentedControl, Select, Switch, Tabs, Text, TextInput } from '@prismata/react';
import motionRecipes from '@prismata/core/motion-recipes';
import { DemoFrame } from '../_site/DemoFrame';
import { EnvScope, useSiteEnv } from '../_site/env';

import ButtonVariants from '../_demos/button/Variants';
import ButtonCard from '../_demos/button/CardShape';
import ButtonToggle from '../_demos/button/Toggle';
import ButtonDisabled from '../_demos/button/Disabled';
import TabsBasic from '../_demos/tabs/Basic';
import TabsVertical from '../_demos/tabs/Vertical';
import TabsDisabled from '../_demos/tabs/Disabled';
import RadioBasic from '../_demos/radio-group/Basic';
import RadioHorizontal from '../_demos/radio-group/Horizontal';
import RadioInvalid from '../_demos/radio-group/Invalid';
import Workspace from '../_demos/home/Workspace';
import BlockAuth from '../_demos/blocks/Auth';
import BlockPricing from '../_demos/blocks/Pricing';
import BlockSettings from '../_demos/blocks/Settings';

/* Every demo, by its file under app/_demos/. */
const DEMOS: Record<string, ComponentType> = {
  'button/Variants.tsx': ButtonVariants,
  'button/CardShape.tsx': ButtonCard,
  'button/Toggle.tsx': ButtonToggle,
  'button/Disabled.tsx': ButtonDisabled,
  'tabs/Basic.tsx': TabsBasic,
  'tabs/Vertical.tsx': TabsVertical,
  'tabs/Disabled.tsx': TabsDisabled,
  'radio-group/Basic.tsx': RadioBasic,
  'radio-group/Horizontal.tsx': RadioHorizontal,
  'radio-group/Invalid.tsx': RadioInvalid,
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
function PressLive() {
  return <div className="row"><Button variant="primary">Press me</Button><Button>Or me</Button></div>;
}
function TabsTravel() {
  return <Tabs label="Travel" items={['Day', 'Week', 'Month', 'Year'].map((d) => ({ id: d, label: d, content: <Text>{d} view</Text> }))} />;
}
function RadioLive() {
  return (
    <RadioGroup label="Size" orientation="horizontal" defaultValue="m">
      <Radio value="s">Small</Radio><Radio value="m">Medium</Radio><Radio value="l">Large</Radio>
    </RadioGroup>
  );
}
const LIVE: Record<string, ComponentType> = { press: PressLive, travel: TabsTravel, radio: RadioLive };

interface Recipe { id: string; label: string; duration: number; engine: string; reduced: string; spring?: { dampingRatio: number } }
const recipes = (motionRecipes as unknown as { recipes: Recipe[] }).recipes;

/* One motion recipe, played by the component itself at the reader's speed and
   at a quarter of it, both following reduced motion. */
export function MotionCard({ recipeId, marks, live }: { recipeId: string; marks: string; live: string }) {
  const recipe = recipes.find((r) => r.id === recipeId);
  const { env } = useSiteEnv();
  const slow = useMemo(() => ({ ...env, motionSpeed: 0.25 }), [env]);
  const Live = LIVE[live];
  if (!recipe || !Live) return null;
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
          <EnvScope env={env} className="motion-stage"><Live /></EnvScope>
          <figcaption>At your speed ({env.motionSpeed}×)</figcaption>
        </figure>
        <figure>
          <EnvScope env={slow} className="motion-stage"><Live /></EnvScope>
          <figcaption>At 0.25×, to watch it</figcaption>
        </figure>
      </div>
    </div>
  );
}
