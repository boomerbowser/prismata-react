'use client';

/* What the live controls have set, read by the one component they control.
 * scripts/play-index.ts wraps that component in a copy of its example, so the
 * example itself is never written for the controls. */
import { createContext, useContext, type ComponentType } from 'react';

export type Overrides = Readonly<Record<string, string | boolean>>;
export const PlayContext = createContext<Overrides>({});

export function playable<P>(Component: ComponentType<P>): ComponentType<P> {
  const Any = Component as ComponentType<Record<string, unknown>>;
  return function Played(props: P) {
    return <Any {...(props as Record<string, unknown>)} {...useContext(PlayContext)} />;
  };
}
