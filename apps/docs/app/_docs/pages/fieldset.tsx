import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A named group of related fields.',
  imports: ['Fieldset'],
  choose: { prefer: 'Use a fieldset for fields that belong together under one heading: an address, payment details.', instead: [{ id: 'form-field', when: 'it is a single field.' }, { id: 'checkbox-group', when: 'the group is checkboxes.' }] },
  examples: [{ id: 'address', title: 'Panelled', file: 'fieldset/Address.tsx', align: 'start',
    body: <><code className="inline">panelled</code> sets the group on Haze. <code className="inline">isDisabled</code> disables every control inside.</> }],
  props: 'Fieldset',
  a11y: { roles: 'A native fieldset whose legend names the group.', keys: [], notes: ['Disabling the set disables its controls.'] },
  motion: [],
  related: ['form-field', 'address-form', 'checkbox-group'],
};

export default doc;
