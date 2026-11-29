import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A password field with a reveal toggle and an optional strength measure.',
  imports: ['PasswordInput'],
  choose: { prefer: 'Use a password input wherever a secret is typed.', instead: [{ id: 'pin-input', when: 'it is a short numeric code.' }] },
  examples: [{ id: 'strength', title: 'Reveal and strength', file: 'password-input/Strength.tsx', align: 'start',
    body: <>You supply the strength: a score for the bar’s length and a label, which is what is announced. Prismata never judges a password itself.</> }],
  props: 'PasswordInput',
  a11y: { roles: 'A native password input with its label. The reveal toggle is a button named after reveals (“Show the password”) with aria-pressed.', keys: [[['Tab'], 'Moves into and out of the field'], [['Tab'], 'Reaches the reveal toggle'], [['Enter', 'Space'], 'Shows or hides the password']],
    notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Focus rings appear for keyboard focus only.', 'The strength is said in words, not only drawn as a bar.'] },
  motion: [],
  related: ['text-input', 'pin-input', 'auth-block'],
};

export default doc;
