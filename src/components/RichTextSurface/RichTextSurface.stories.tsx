import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { RichTextSurface, Mentions, type FormatAction } from './RichTextSurface.js';
import { only } from '../../../.storybook/environment.js';

const Bold = (
  <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" /></svg>
);
const Italic = (
  <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M14 5h-4M14 19h-4M13 5l-2 14" /></svg>
);

/* The editor (the document, the paste pipeline, the serialisation) is the
   product's, so the story uses a stand-in: a plain editable region with the
   name and the multi-line role a real editor would carry. */
const Editor = ({ label }: { label: string }) => (
  <div
    role="textbox"
    aria-multiline="true"
    aria-label={label}
    contentEditable
    suppressContentEditableWarning
    style={{ minBlockSize: 120, outline: 'none' }}
  >
    Figures are due the Wednesday before the board meets.
  </div>
);

const meta = {
  title: 'Inputs/RichTextSurface',
  component: RichTextSurface,
  parameters: {
    docs: {
      description: {
        component:
          'The surface around a rich text editor: a field (Prismata\'s `field` surface) with a '
          + 'formatting toolbar whose buttons say whether the selection already has their format. '
          + 'The editor itself is the product\'s. It owns the document, and whatever it renders '
          + 'puts a value in the form. `Mentions` is the suggestion list that follows a trigger '
          + 'character.',
      },
    },
  },
  args: { label: 'Note', description: 'Shown to everyone on the account.', children: <Editor label="Note" /> },
  render: function RichTextStory(args) {
    const [bold, setBold] = useState(false);
    const [italic, setItalic] = useState(false);
    const actions: FormatAction[] = [
      { id: 'bold', label: 'Bold', icon: Bold, isActive: bold, onToggle: () => { setBold((on) => !on); } },
      { id: 'italic', label: 'Italic', icon: Italic, isActive: italic, onToggle: () => { setItalic((on) => !on); } },
    ];
    return (
      <div style={{ maxInlineSize: 520 }}>
        <RichTextSurface {...only(args)} actions={args.isReadOnly ? [] : actions} />
      </div>
    );
  },
} satisfies Meta<typeof RichTextSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With formatting controls that report their own state. */
export const Default: Story = {};
/** Read only: the surface without its toolbar. */
export const ReadOnly: Story = { args: { isReadOnly: true } };
/** Refused, with the reason in words. */
export const Invalid: Story = { args: { errorMessage: 'A note cannot be empty.' } };

/** The suggestions that follow "@", announced through the surface's own semantics. */
export const WithMentions: StoryObj<typeof Mentions> = {
  render: () => (
    <div style={{ maxInlineSize: 520 }}>
      <Mentions
        isOpen
        options={[{ value: 'ada', label: 'Ada Lovelace' }, { value: 'alan', label: 'Alan Turing' }]}
        highlightedValue="ada"
        onSelect={fn()}
      >
        <Editor label="Message" />
      </Mentions>
    </div>
  ),
};

const PEOPLE = [{ value: 'ada', label: 'Ada Lovelace' }, { value: 'alan', label: 'Alan Turing' }, { value: 'grace', label: 'Grace Hopper' }];

/** Type "@" and a name. The list opens under the caret, in a text area and in an editable region. */
export const AtTheCaret: StoryObj<typeof Mentions> = {
  render: function AtTheCaretStory() {
    const [query, setQuery] = useState<Record<string, string | null>>({});
    const read = (field: string, text: string): void => {
      const found = /@(\w*)$/.exec(text);
      setQuery((was) => ({ ...was, [field]: found ? found[1]!.toLowerCase() : null }));
    };
    const props = (field: string) => {
      const asked = query[field] ?? null;
      const options = PEOPLE.filter((one) => one.label.toLowerCase().includes(asked ?? ''));
      return { isOpen: asked !== null, options, onSelect: fn(), ...(options[0] ? { highlightedValue: options[0].value } : {}) };
    };
    return (
      <div style={{ display: 'grid', gap: 32, maxInlineSize: 520 }}>
        <Mentions {...props('comment')}>
          <textarea
            aria-label="Comment"
            rows={4}
            style={{ inlineSize: '100%', boxSizing: 'border-box', font: 'inherit', padding: 16 }}
            onChange={(event) => { read('comment', event.target.value.slice(0, event.target.selectionEnd)); }}
          />
        </Mentions>
        <Mentions {...props('message')}>
          <div
            role="textbox"
            tabIndex={0}
            aria-multiline="true"
            aria-label="Message"
            contentEditable
            suppressContentEditableWarning
            style={{ minBlockSize: 120, padding: 16 }}
            onInput={(event) => { read('message', event.currentTarget.textContent ?? ''); }}
          />
        </Mentions>
      </div>
    );
  },
};
