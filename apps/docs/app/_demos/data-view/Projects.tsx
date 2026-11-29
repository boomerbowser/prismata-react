'use client';
/* Demo: Data view switching between grid and list. */
import { Card, DataView, Text } from '@prismata/react';

const projects = ['Onboarding', 'Pricing', 'Dark mode', 'Search', 'Billing', 'Exports'];

export default function Projects() {
  return (
    <DataView
      label="Projects"
      minCellWidth="180px"
      items={projects.map((p) => ({ id: p, content: <Card><Text>{p}</Text></Card> }))}
    />
  );
}
