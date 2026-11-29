'use client';
/* Demo: Space as one explicit gap. */
import { Space, Text } from '@prismata/react';

export default function Between() {
  return (
    <div>
      <Text>The first paragraph.</Text>
      <Space size="xl" />
      <Text>A paragraph that starts a new thought, so it stands further away.</Text>
    </div>
  );
}
