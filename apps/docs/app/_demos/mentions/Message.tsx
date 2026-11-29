'use client';
/* Demo: Mentions following "@" in a text surface. */
import { useState } from 'react';
import { Mentions } from '@prismata/react';

const people = [
  { value: 'ada', label: 'Ada Lovelace', description: 'Engineering' },
  { value: 'alan', label: 'Alan Turing', description: 'Research' },
  { value: 'grace', label: 'Grace Hopper', description: 'Platform' },
];

export default function Message() {
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState('');
  return (
    <Mentions isOpen={open} options={people} highlightedValue="ada" onSelect={(o) => { setPicked(o.label); setOpen(false); }}>
      <div role="textbox" aria-multiline="true" aria-label="Message" contentEditable suppressContentEditableWarning
        style={{ minBlockSize: 96, outline: 'none' }}>
        {picked ? `Thanks @${picked}` : 'Thanks @'}
      </div>
    </Mentions>
  );
}
