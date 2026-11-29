import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'What a place holds when it holds nothing, and what to do next.',
  imports: ['EmptyState'],
  choose: { prefer: 'Use an empty state inside a list, table or panel with nothing to show.', instead: [{ id: 'empty-screen', when: 'the whole screen is empty.' }, { id: 'result', when: 'it reports the outcome of a task.' }] },
  examples: [{ id: 'kinds', title: 'Empty and no results', file: 'empty-state/Kinds.tsx', align: 'start',
    body: <>Nothing yet and nothing matching are different situations, and read differently. Teach the next step rather than saying “nothing here”. It plays empty-in only when the collection really is empty.</> }],
  props: 'EmptyState',
  a11y: { roles: 'A region named by its title. An illustration is hidden.', keys: [], notes: ['It is real text, never an illustration alone.'] },
  motion: [],
  related: ['empty-screen', 'result', 'list'],
};

export default doc;
