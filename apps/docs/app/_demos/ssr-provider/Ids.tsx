'use client';
/* Demo: SSRProvider, which is harmless and unnecessary on React 18 and later. */
import { SSRProvider, TextInput } from '@prismata/react';

export default function Ids() {
  return (
    <SSRProvider>
      <TextInput label="Name" description="Its label and description are wired by ids that match on server and client." />
    </SSRProvider>
  );
}
