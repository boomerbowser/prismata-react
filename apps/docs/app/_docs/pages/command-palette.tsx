import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A searchable list of every command, over a Mirage backdrop.',
  imports: ['CommandPalette'],
  choose: {
    prefer: 'Use a command palette to let people run any command or reach any place by typing, usually on ⌘K.',
    instead: [{ id: 'menu', when: 'the actions belong to one control.' }, { id: 'search-input', when: 'people are searching content, not commands.' }],
  },
  examples: [{ id: 'commands', title: 'Grouped commands', file: 'command-palette/Commands.tsx',
    body: <>Matching ignores case and accents. With nothing matched it says so; while <code className="inline">isLoading</code> it says it is still loading, which is a different thing.</> }],
  props: 'CommandPalette',
  a11y: { roles: 'A modal dialog holding a combobox and a listbox. The highlighted row is named by aria-activedescendant, so focus stays in the field.', keys: [[['↑', '↓'], 'Moves the highlight'], [['Enter'], 'Runs the highlighted command'], [['Esc'], 'Closes and returns focus']],
    notes: ['Focus never leaves the search field.', 'A shortcut is announced as a shortcut; nothing is marked with a check.', 'Disabled commands are skipped.'] },
  motion: [{ recipe: 'menu-in', marks: 'The palette arrives over Mirage and leaves with menu-out.', live: 'command-palette/Commands.tsx' }],
  related: ['menu', 'dialog', 'search-input'],
};

export default doc;
