import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows values on a grid as shades of one colour.',
  imports: ['Heatmap'],
  choose: { prefer: 'Use a heatmap for values across two categories, such as day and hour.', instead: [{ id: 'calendar-heatmap', when: 'the grid is days of the year.' }] },
  examples: [{ id: 'basic', title: 'Day and time', file: 'heatmap/Basic.tsx', align: 'start',
    body: <>Values are written in the cells unless <code className="inline">showValues</code> is false, so shade is never the only signal.</> }],
  props: 'Heatmap',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['calendar-heatmap', 'geo-map'],
};

export default doc;
