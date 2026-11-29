import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A small Frost surface of detail, tied to the control that opened it.',
  imports: ['PopoverTrigger', 'Popover'],
  choose: { prefer: 'Use a popover for a little interactive or detailed content beside its control.', instead: [{ id: 'tooltip', when: 'it is one line of description.' }, { id: 'hover-card', when: 'it previews something on hover.' }, { id: 'dialog', when: 'it needs a decision.' }] },
  examples: [{ id: 'details', title: 'With an arrow', file: 'popover/Details.tsx', minHeight: 240,
    body: <>The arrow is a square carrying the surface’s own material, so it matches the diffusion. It is part of this page as <code className="inline">hasArrow</code>.</> }],
  props: 'Popover',
  a11y: { roles: 'A non-modal dialog named by label. The trigger carries aria-expanded; focus moves in for interactive content.', keys: [[['Enter', 'Space'], 'Opens from the trigger'], [['Esc'], 'Closes and returns focus']], notes: ['Clicking outside closes it.'] },
  motion: [{ recipe: 'popover-in', marks: 'Arrives beside its trigger; popover-out leaves without trapping focus.', live: 'popover/Details.tsx' }],
  related: ['tooltip', 'hover-card', 'dialog'],
};

export default doc;
