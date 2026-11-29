import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shows a value for each day, laid out as a calendar.',
  imports: ['CalendarHeatmap'],
  choose: { prefer: 'Use a calendar heatmap for activity by day.', instead: [{ id: 'heatmap', when: 'the grid is not days.' }, { id: 'calendar', when: 'people choose a date.' }] },
  examples: [{ id: 'basic', title: 'A month', file: 'calendar-heatmap/Basic.tsx', align: 'start',
    body: <><code className="inline">weekStart</code> sets the first day of the week; Monday by default.</> }],
  props: 'CalendarHeatmap',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['heatmap', 'calendar'],
};

export default doc;
