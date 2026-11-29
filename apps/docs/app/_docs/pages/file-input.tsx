import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A named button that opens the platform’s file picker.',
  imports: ['FileInput'],
  choose: { prefer: 'Use a file input to choose one or a few files.', instead: [{ id: 'dropzone', when: 'dragging files in should work too.' }, { id: 'upload', when: 'you show upload progress per file.' }] },
  examples: [{ id: 'avatar', title: 'One image', file: 'file-input/Avatar.tsx', align: 'start' }],
  props: 'FileInput',
  a11y: { roles: 'A button from React Aria’s FileTrigger, labelled, over a native file input.', keys: [[['Enter', 'Space'], 'Opens the file picker']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.'] },
  motion: [],
  related: ['dropzone', 'upload', 'upload-zone'],
};

export default doc;
