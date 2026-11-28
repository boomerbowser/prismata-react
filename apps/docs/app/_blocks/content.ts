/* The blocks written out in full so far: the demo that previews each one, and
 * the library file a reader forks. Read on the server. A block without an
 * entry gets the generated page, never an empty preview box. */
export interface BlockDoc {
  /** Under app/_demos/. */
  demo: string;
  /** Under the repository's src/. */
  source: string;
  exportName: string;
  /** The preview frame's height at desktop width. */
  height: number;
  lead: string;
}

export const BLOCK_DOCS: Record<string, BlockDoc> = {
  'auth-block': { demo: 'blocks/Auth.tsx', source: 'components/AuthBlock/AuthBlock.tsx', exportName: 'AuthBlock', height: 640,
    lead: 'Sign in, register, reset and verify in one block, with one error message for every failure.' },
  'pricing-block': { demo: 'blocks/Pricing.tsx', source: 'components/PricingBlock/PricingBlock.tsx', exportName: 'PricingBlock', height: 620,
    lead: 'Plan comparison where the recommended plan is stated in words, not only styled.' },
  'settings-block': { demo: 'blocks/Settings.tsx', source: 'components/SettingsBlock/SettingsBlock.tsx', exportName: 'SettingsBlock', height: 520,
    lead: 'Grouped preferences that save immediately or behind a save bar, and announce unsaved changes.' },
};

/* "Built from", read from the block's own imports. */
export function builtFrom(source: string): string[] {
  const ids = new Set<string>();
  for (const m of source.matchAll(/from '\.\.\/([A-Z]\w+)\/\1\.js'/g)) {
    ids.add(m[1]!.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase());
  }
  return [...ids];
}
