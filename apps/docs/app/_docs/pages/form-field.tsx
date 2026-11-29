import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Gives a control the library does not ship the same label, help and error wiring.',
  imports: ['FormField'],
  choose: { prefer: 'Use a form field around a third-party editor, a canvas or a bespoke control.', instead: [{ id: 'text-input', when: 'a Prismata input already covers it; every one binds its own label.' }, { id: 'fieldset', when: 'several fields share one heading.' }] },
  examples: [{ id: 'custom', title: 'Around your own control', file: 'form-field/Custom.tsx', align: 'start',
    body: <>The label points at the control by id, help and error both describe it, and the message alone marks it invalid.</> }],
  props: 'FormField',
  a11y: { roles: 'Wiring only: label for, aria-describedby with both help and error, aria-invalid and aria-required on the child.', keys: [], notes: ['Errors are announced; hints stay quiet.', 'Required is stated in the accessibility tree, not only with an asterisk.'] },
  motion: [{ recipe: 'hint-in', marks: 'Help and error text arrive in place; hint-out removes them after completion.', live: 'form-field/Custom.tsx' }],
  related: ['fieldset', 'helper-text', 'text-input'],
};

export default doc;
