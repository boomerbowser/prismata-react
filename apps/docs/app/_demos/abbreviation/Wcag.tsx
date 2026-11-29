'use client';
/* Demo: Abbreviation with its expansion. */
import { Abbr, Text } from '@prismata/react';

export default function Wcag() {
  return <Text>Prismata holds its components to <Abbr expansion="Web Content Accessibility Guidelines">WCAG</Abbr> 2.2 AA.</Text>;
}
