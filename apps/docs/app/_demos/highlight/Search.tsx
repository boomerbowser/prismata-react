'use client';
/* Demo: Highlight the matches of a query. */
import { useState } from 'react';
import { Highlight, Stack, TextInput } from '@prismata/react';

export default function Search() {
  const [q, setQ] = useState('frost');
  return (
    <Stack gap="sm">
      <TextInput label="Highlight" value={q} onChange={setQ} />
      <div className="pr-resin panel" style={{ padding: 24 }}>
        <Highlight query={q}>Frost sits between Plastic and Resin; a Frost panel holds Haze wells.</Highlight>
      </div>
    </Stack>
  );
}
