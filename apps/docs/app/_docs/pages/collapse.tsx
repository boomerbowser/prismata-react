import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows and hides one region, under a trigger you supply.',
  imports: ['Collapse'],
  choose: { prefer: 'Use a collapse for one optional block of detail.', instead: [{ id: 'accordion', when: 'there are several sections.' }, { id: 'spoiler', when: 'it is long text shown partly.' }] },
  examples: [{ id: 'details', title: 'Details', file: 'collapse/Details.tsx', align: 'start',
    body: <>The trigger is yours: give it <code className="inline">aria-expanded</code> and point <code className="inline">aria-controls</code> at the collapse’s <code className="inline">id</code>.</> }],
  props: 'Collapse',
  a11y: { roles: 'A region under the id the trigger points at. Closed, it renders nothing at all.', keys: [], notes: ['Hidden content is truly hidden from assistive technology.'] },
  motion: [{ recipe: 'accordion-in', marks: 'Content arrives when it opens and stays for the exit recipe before going.', live: 'collapse/Details.tsx' }],
  related: ['accordion', 'spoiler'],
};

export default doc;
