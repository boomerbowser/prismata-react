import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A hint or error message on its own, styled as Prismata’s field messages.',
  imports: ['HelperText'],
  choose: { prefer: 'Use helper text for guidance attached to something that is not a field, such as a switch or a group of buttons.', instead: [{ id: 'form-field', when: 'it belongs to a field; every field has description and errorMessage.' }] },
  examples: [{ id: 'hint', title: 'Hint and error', file: 'helper-text/Hint.tsx', align: 'start',
    body: <>Give it an id and point the control at it with <code className="inline">aria-describedby</code>. An error carries a mark as well as colour.</> }],
  props: 'HelperText',
  a11y: { roles: 'Plain text, associated by the aria-describedby you set. With isError it is announced.', keys: [], notes: ['A hint stays quiet; an error is announced once.'] },
  motion: [{ recipe: 'hint-in', marks: 'The message arrives in place.', live: 'helper-text/Hint.tsx' }],
  related: ['form-field', 'text-input'],
};

export default doc;
