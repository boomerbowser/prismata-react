'use client';

/* Fidelity tiers, bound to React.
 *
 * Prismata renders at one of three fidelities: `baseline` (the approved
 * appearance, and the default), `full` (desktops with a hardware GPU: Liquid
 * Glass lensing and a tracked specular on Resin) and `lite` (devices that
 * cannot afford live backdrop blur: Frost and Resin painted from a frozen copy
 * of Plastic's atmosphere). Core owns the rules: which tier a device gets
 * (`resolveFidelity`), what each tier draws (`@prismata/core/fidelity`, a
 * stylesheet the consumer imports) and the small runtime that full and lite
 * need (`enhance`). This file resolves the tier per provider scope and runs
 * that runtime on the scope's element. It decides nothing itself.
 *
 * The tier is decided on the client, because the device rules read what the
 * browser reports (platform, model, GPU). Until those signals arrive a scope
 * renders the tier it can know without them: the requested tier when it is
 * `full` or `lite` with no device rules, and `baseline` otherwise. Server
 * markup therefore never claims a tier a device rule might take away, and
 * `auto` never flashes `full` on a device it would send to `lite`.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import fidelityCore from '@prismata/core/core/fidelity';
import type {
  FidelityRequest, FidelityRule, FidelitySignals, FidelityTier,
} from '@prismata/core/core/fidelity';

export type { FidelityRequest, FidelityRule, FidelityTier } from '@prismata/core/core/fidelity';

export interface PrismataFidelity {
  /** What the scope asked for, inherited from the nearest provider that asked. */
  requested: FidelityRequest;
  /** What the scope renders. */
  tier: FidelityTier;
  /** Why: 'requested', 'auto', 'accessibility setting', 'rule N (name)', the
   *  auto signal that chose lite, or 'pending' before the device is known. */
  reason: string;
  /** The device rules in force for this scope. */
  rules: readonly FidelityRule[];
}

const BASELINE: PrismataFidelity = { requested: 'baseline', tier: 'baseline', reason: 'requested', rules: [] };

export const PrismataFidelityContext = createContext<PrismataFidelity | null>(null);

/* Signals are read once per page and shared by every provider: the GPU probe
   creates a WebGL context, which is not something to do per scope. */
let signalsPromise: Promise<FidelitySignals> | null = null;
function deviceSignals(): Promise<FidelitySignals> {
  signalsPromise ??= fidelityCore.collectSignals();
  return signalsPromise;
}

/** Resolve a scope's tier. Used by `PrismataProvider`. */
export function useFidelityResolution(
  requestedProp: FidelityRequest | undefined,
  rulesProp: readonly FidelityRule[] | undefined,
  effects: string,
): PrismataFidelity {
  const inherited = useContext(PrismataFidelityContext);
  const requested = requestedProp ?? inherited?.requested ?? 'baseline';
  const rules = rulesProp ?? inherited?.rules ?? [];
  const [signals, setSignals] = useState<FidelitySignals | null>(null);

  useEffect(() => {
    if (requested === 'baseline' || typeof window === 'undefined') return undefined;
    let live = true;
    void deviceSignals().then((s) => { if (live) setSignals(s); });
    return () => { live = false; };
  }, [requested]);

  if (requested === 'baseline') return { requested, tier: 'baseline', reason: 'requested', rules };
  if (!signals) {
    const knowable = (requested === 'full' || requested === 'lite') && rules.length === 0 && effects !== 'opaque';
    return { requested, tier: knowable ? requested : 'baseline', reason: knowable ? 'requested' : 'pending', rules };
  }
  /* Reduced transparency and forced colours reach the scope as the opaque
     effects setting (PrismataProvider resolves them there), and core resolves
     opaque to baseline. */
  const { tier, reason } = fidelityCore.resolveFidelity({ requested, rules, signals, effects });
  return { requested, tier, reason, rules };
}

/** Run the tier's runtime on an element: the lens and specular for `full`,
 *  the frozen atmosphere's alignment for `lite`, nothing for `baseline`. */
export function useFidelityRuntime(element: Element | null, tier: FidelityTier): void {
  useEffect(() => {
    if (!element || tier === 'baseline') return undefined;
    return fidelityCore.enhance(element);
  }, [element, tier]);
}

/**
 * The scope's fidelity: what was asked for, what renders, and why.
 *
 * Outside a provider this reports baseline, because baseline is what renders
 * there, rather than throwing as `usePrismataTheme` does: no component needs
 * the tier to render correctly, so a missing provider is not an error here.
 */
export function usePrismataFidelity(): PrismataFidelity {
  return useContext(PrismataFidelityContext) ?? BASELINE;
}
