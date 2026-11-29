'use client';
/* Demo: Rich text surface with its formatting toolbar. */
import { useState } from 'react';
import { RichTextSurface, type FormatAction } from '@prismata/react';

const bold = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" /></svg>
);
const italic = (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h-4M14 19h-4M13 5l-2 14" /></svg>
);

/* A stand-in for your editor: a named, multi-line editable region. */
const Editor = ({ label, text }: { label: string; text: string }) => (
  <div role="textbox" aria-multiline="true" aria-label={label} contentEditable suppressContentEditableWarning
    style={{ minBlockSize: 96, outline: 'none' }}>
    {text}
  </div>
);

export default function Note() {
  const [isBold, setBold] = useState(false);
  const [isItalic, setItalic] = useState(false);
  const actions: FormatAction[] = [
    { id: 'bold', label: 'Bold', icon: bold, isActive: isBold, onToggle: () => setBold((on) => !on) },
    { id: 'italic', label: 'Italic', icon: italic, isActive: isItalic, onToggle: () => setItalic((on) => !on) },
  ];
  return (
    <RichTextSurface label="Note" description="Shown to everyone on the account." actions={actions}>
      <Editor label="Note" text="Figures are due the Wednesday before the board meets." />
    </RichTextSurface>
  );
}
