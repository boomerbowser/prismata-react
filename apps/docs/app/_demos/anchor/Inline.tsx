'use client';
/* Demo: Anchor in running text, and an external link. */
import { Anchor, Text } from '@prismata/react';

export default function Inline() {
  return (
    <Text>
      Read the <Anchor href="#install">installation guide</Anchor>, or the{' '}
      <Anchor href="https://www.w3.org/TR/WCAG22/" isExternal>WCAG 2.2 recommendation</Anchor>.
    </Text>
  );
}
