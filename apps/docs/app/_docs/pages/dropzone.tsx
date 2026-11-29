import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A region that accepts dragged files, with a button that does the same.',
  imports: ['DropZone'],
  choose: { prefer: 'Use a drop zone where people often drag files in, such as attachments.', instead: [{ id: 'file-input', when: 'a button alone is enough.' }, { id: 'upload-zone', when: 'you show each file uploading.' }] },
  examples: [{ id: 'attachments', title: 'Attachments', file: 'dropzone/Attachments.tsx', align: 'start',
    body: <>Dragging is never the only route: the zone always has exactly one chooser button, one description and one error.</> }],
  props: ['DropZone', 'FileInput'],
  a11y: { roles: 'A drop target from React Aria’s DropZone, holding a file chooser button.', keys: [[['Enter', 'Space'], 'Opens the file picker from the button']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'Accepting and rejecting are shown with words as well as colour.'] },
  motion: [{ recipe: 'drag-settle', marks: 'The zone settles after a valid drop.', live: 'dropzone/Attachments.tsx' }],
  related: ['file-input', 'upload-zone', 'upload'],
};

export default doc;
