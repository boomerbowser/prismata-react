import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'PrismataProvider: the palette, mode and every other axis for what it wraps.',
  imports: ['PrismataProvider'],
  choose: { prefer: 'Wrap your app in one provider, and nest another for any region that differs.', instead: [{ id: 'direction-provider', when: 'only the direction differs.' }] },
  examples: [{ id: 'scopes', title: 'Two scopes on one page', file: 'theme-provider/Scopes.tsx',
    body: <>Each provider scopes its theme to its own element. See the <a href="/guides/theming/">Theming guide</a> for every axis and its default.</> }],
  props: 'PrismataProvider',
  a11y: { roles: 'A div, or the element in as. It sets color-scheme so native controls and scrollbars match the mode.', keys: [], notes: ['mode="system" follows the operating system and changes with it.'] },
  motion: [],
  related: ['direction-provider', 'global-styles', 'reduced-effects'],
};

export default doc;
