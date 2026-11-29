import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A number formatted in the provider’s locale.',
  imports: ['NumberFormatter'],
  choose: { prefer: 'Use the number formatter wherever you show a figure, so it follows the locale.', instead: [{ id: 'rolling-number', when: 'it changes live.' }] },
  examples: [{ id: 'figures', title: 'Currency, percent and plain', file: 'number-formatter/Figures.tsx', align: 'start',
    body: <><code className="inline">format</code> takes Intl.NumberFormat options. It is a Text, so it takes Text’s props too.</> }],
  props: ['NumberFormatter', 'Text'],
  a11y: { roles: 'Text: the formatted value is the content, with no separate spoken form.', keys: [], notes: [] },
  motion: [],
  related: ['text', 'statistic', 'price'],
};

export default doc;
