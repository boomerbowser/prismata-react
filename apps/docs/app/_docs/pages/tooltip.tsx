import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'One line describing a control, on hover or focus.',
  imports: ['TooltipTrigger', 'Tooltip'],
  choose: { prefer: 'Use a tooltip to add a description to a control that already has a name.', instead: [{ id: 'popover', when: 'it holds anything interactive.' }, { id: 'helper-text', when: 'everyone should see it.' }] },
  examples: [{ id: 'refresh', title: 'On an icon button', file: 'tooltip/Refresh.tsx', minHeight: 160 }],
  props: 'Tooltip',
  a11y: { roles: 'A tooltip from React Aria, describing its trigger. It is never the only accessible name.', keys: [[['Tab'], 'Focusing the trigger shows it'], [['Esc'], 'Hides it']], notes: ['It stays while hovered.'] },
  motion: [{ recipe: 'tooltip-in', marks: 'Arrives on focus or hover; leaves when both have gone.', live: 'tooltip/Refresh.tsx' }],
  related: ['popover', 'hover-card', 'icon-button'],
};

export default doc;
