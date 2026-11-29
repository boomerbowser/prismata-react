import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Sections that open one at a time under their headers.',
  imports: ['Accordion'],
  choose: { prefer: 'Use an accordion for several sections that people read one at a time: questions, settings groups.', instead: [{ id: 'tabs', when: 'the sections are peers compared side by side.' }, { id: 'collapse', when: 'there is one section.' }] },
  examples: [{ id: 'faq', title: 'Questions', file: 'accordion/Faq.tsx', align: 'start',
    body: <>Opening one closes the other, unless <code className="inline">allowsMultipleExpanded</code>. Set <code className="inline">headingLevel</code> so the rows fit the page’s outline; they are h3 by default.</> }],
  props: 'Accordion',
  a11y: { roles: 'Each header is a button with aria-expanded and aria-controls, from React Aria’s DisclosureGroup.', keys: [[['Enter', 'Space'], 'Opens or closes the section'], [['Tab'], 'Moves between headers and into an open section']], notes: ['The chevron turns; the header does not move.'] },
  motion: [{ recipe: 'accordion-in', marks: 'The content arrives as the row opens, never on load.', live: 'accordion/Faq.tsx' }],
  related: ['collapse', 'tabs', 'spoiler'],
};

export default doc;
