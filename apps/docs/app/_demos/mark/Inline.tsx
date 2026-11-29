'use client';
/* Demo: Mark in a sentence. */
import { Mark, Text } from '@prismata/react';

export default function Inline() {
  return <Text>The invoice is due on <Mark>1 December</Mark>, not the 15th.</Text>;
}
