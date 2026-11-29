import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Shades regions of a map by value.',
  imports: ['GeoMap'],
  choose: { prefer: 'Use a geographic map when location is the point.', instead: [{ id: 'bar-chart', when: 'the regions are better compared as a list.' }, { id: 'heatmap', when: 'the grid is regular.' }] },
  examples: [{ id: 'basic', title: 'Fictional regions', file: 'geo-map/Basic.tsx', align: 'start',
    body: <>You supply the GeoJSON and the join: a component that shipped a world outline would ship one opinion about borders to every product. A region the join missed shows the plot through, with its border.</> }],
  props: 'GeoMap',
  a11y: { roles: 'A figure named by its label, with a plot that is one group of focusable marks, and the same data as a table behind Show as table.', keys: [[['Tab'], 'Enters the plot on one mark (one tab stop)'], [['←', '→', '↑', '↓'], 'Moves between marks, each naming itself and its value'], [['Home', 'End'], 'Goes to the first or last mark'], [['Enter', 'Space'], 'Shows or hides the table, from its button']], notes: ['A gap in the data is shown as a gap, not as zero.', 'Series are told apart by marker and dash as well as colour.'] },
  motion: [],
  related: ['heatmap', 'bar-chart'],
};

export default doc;
