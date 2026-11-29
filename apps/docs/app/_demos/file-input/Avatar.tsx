'use client';
/* Demo: File input. */
import { useState } from 'react';
import { FileInput, Stack, Text } from '@prismata/react';

export default function Avatar() {
  const [name, setName] = useState('');
  return (
    <Stack gap="sm" align="start">
      <FileInput
        label="Profile photo"
        description="PNG or JPEG."
        acceptedFileTypes={['image/png', 'image/jpeg']}
        onSelect={(files) => setName(files?.[0]?.name ?? '')}
      />
      <Text>{name ? `Chosen: ${name}` : 'No file chosen.'}</Text>
    </Stack>
  );
}
