import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Prismata’s field and toolbar around any rich text editor.',
  imports: ['RichTextSurface'],
  choose: { prefer: 'Use the surface when you bring your own editor engine and want Prismata’s field, toolbar and states around it.', instead: [{ id: 'textarea', when: 'plain text is enough.' }] },
  examples: [{ id: 'note', title: 'With formatting actions', file: 'rich-text-surface/Note.tsx', align: 'start',
    body: <>The surface is engine-agnostic. For a complete editor with TipTap already bound to it, import <code className="inline">RichTextEditor</code> from <code className="inline">@prismata/react/editor</code>.</> }],
  props: 'RichTextSurface',
  a11y: { roles: 'A labelled field. The formatting actions are one toolbar, each reporting its state with aria-pressed. The editor inside exposes its own semantics.', keys: [[['Tab'], 'Moves from the toolbar to the text'], [['←', '→'], 'Moves within the toolbar'], [['Enter', 'Space'], 'Toggles a format']], notes: ['The label is bound to the field; description and error are joined to it by aria-describedby.', 'An error is text with a mark, and sets aria-invalid, never colour alone.', 'A format changed by a shortcut while typing is announced politely.'] },
  motion: [],
  related: ['mentions', 'textarea', 'editor-block'],
};

export default doc;
