import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A short code typed into separate wells that advance by themselves.',
  imports: ['PinInput'],
  choose: { prefer: 'Use a PIN input for one-time codes and short PINs.', instead: [{ id: 'password-input', when: 'the secret is a password.' }, { id: 'mask-input', when: 'the value is a longer formatted number.' }] },
  examples: [{ id: 'code', title: 'Verification code', file: 'pin-input/Code.tsx', align: 'start',
    body: <>A paste fills every well. <code className="inline">onComplete</code> fires once the last character is in. <code className="inline">isMasked</code> hides the characters.</> }],
  props: 'PinInput',
  a11y: { roles: 'One labelled group of single-character inputs.', keys: [[['Backspace'], 'In an empty well, moves back and deletes'], [['←', '→'], 'Moves between wells']], notes: ['In a narrow space the boxes narrow and stay on one row, at the same height.', 'The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['password-input', 'mask-input', 'auth-block'],
};

export default doc;
