import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A drop surface with each file’s upload listed beneath it.',
  imports: ['UploadZone'],
  choose: { prefer: 'Use an upload zone where dragging many files in is common and their progress matters.', instead: [{ id: 'dropzone', when: 'you do not show progress.' }, { id: 'upload', when: 'a button alone is enough.' }] },
  examples: [{ id: 'assets', title: 'Brand assets', file: 'upload-zone/Assets.tsx', align: 'start',
    body: <>One chooser, one description and one error, never doubled by the list.</> }],
  props: ['Upload', 'DropZone'],
  a11y: { roles: 'A drop target with a chooser button, and a list of files with named remove buttons.', keys: [[['Enter', 'Space'], 'Opens the picker']], notes: ['Dragging is never the only route.', 'Progress and failures are announced.'] },
  motion: [{ recipe: 'drag-settle', marks: 'The zone settles after a drop; each file’s bar follows its progress.', live: 'upload-zone/Assets.tsx' }],
  related: ['upload', 'dropzone', 'file-input'],
};

export default doc;
