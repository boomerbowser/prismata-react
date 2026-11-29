/* The shape of an authored component page (app/_docs/pages/<id>.tsx).
 *
 * Plain content, read by the component page on the server. Each example names
 * its demo file under app/_demos/; the page renders that file and shows it as
 * the source beside it, so the source shown is the source that runs. The facts
 * strip, the props tables, the surfaces and the motion figures are read from
 * core and the library, never written here. A component without a page file
 * gets the generated page. */
import type { ReactNode } from 'react';

export interface Example {
  id: string; title: string; body?: ReactNode; /** Under app/_demos/. */ file: string; align?: 'center' | 'start';
  /** Stage height in px, for a demo whose parts float or open downwards; with
      frame, the iframe's height. */
  minHeight?: number;
  /** A whole screen with its own landmarks: shown in an iframe at three widths. */
  frame?: boolean;
  /** With frame: the demo renders its own main, so the frame must not add one. */
  ownsMain?: boolean;
}
export interface DocModule {
  /** One sentence under the title. */
  lead: string;
  /** Which export(s) the page documents, for the import line. */
  imports: string[];
  /** When to reach for it, and what to use instead. Short. */
  choose: { prefer: string; instead: { id: string; when: string }[] };
  /** Whether app/_docs/live.tsx has a props playground for it. */
  playground?: boolean;
  examples: Example[];
  /** props.generated.json key(s): the first is the component's own. */
  props: string | string[];
  a11y: { roles: string; keys: [string[], string][]; notes: string[] };
  /** Each recipe with the demo file (under app/_demos/) that plays it. */
  motion: { recipe: string; marks: string; live: string }[];
  related: string[];
  storybook?: string;
}
