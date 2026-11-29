import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A file chooser with each file’s progress, size and outcome beneath it.',
  imports: ['Upload'],
  choose: { prefer: 'Use upload when people need to watch files upload and fix failures.', instead: [{ id: 'file-input', when: 'the file is used without uploading.' }, { id: 'upload-zone', when: 'dragging in should work too.' }] },
  examples: [{ id: 'files', title: 'Progress and failure', file: 'upload/Files.tsx', align: 'start',
    body: <>You own the upload and pass each file’s <code className="inline">progress</code> (0 to 1) or <code className="inline">error</code>. Sizes are shown readably, never as a byte count.</> }],
  props: ['Upload', 'FileInput'],
  a11y: { roles: 'A file chooser button and a list of files, each with a named remove button.', keys: [[['Enter', 'Space'], 'Opens the picker, or removes a file']], notes: ['Progress is a number as well as a bar, announced politely.', 'A failure is announced, not only coloured.'] },
  motion: [{ recipe: 'progress-change', marks: 'The bar follows real progress; it never runs ahead of it.', live: 'upload/Files.tsx' }],
  related: ['upload-zone', 'file-input', 'dropzone', 'progress'],
};

export default doc;
