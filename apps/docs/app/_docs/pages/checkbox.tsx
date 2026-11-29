import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A yes-or-no choice, independent of any other.',
  imports: ['Checkbox'],
  choose: { prefer: 'Use a checkbox for a choice that is submitted with a form: consent, a preference.', instead: [{ id: 'switch', when: 'it takes effect at once, like a setting.' }, { id: 'checkbox-group', when: 'several related options are chosen together.' }] },
  examples: [{ id: 'single', title: 'Checked, indeterminate and disabled', file: 'checkbox/Single.tsx', align: 'start',
    body: <><code className="inline">isIndeterminate</code> is set as the property, not as a class, so assistive technology hears “mixed”.</> }],
  props: 'Checkbox',
  a11y: { roles: 'A native checkbox from React Aria, named by its children.', keys: [[['Space'], 'Toggles the checkbox']], notes: ['The mark carries the state as well as the fill.', 'Focus rings appear for keyboard focus only.'] },
  motion: [{ recipe: 'check', marks: 'The mark draws in once the state is set; check-off closes it.', live: 'checkbox/Single.tsx' }],
  related: ['checkbox-group', 'switch', 'radio-group'],
};

export default doc;
