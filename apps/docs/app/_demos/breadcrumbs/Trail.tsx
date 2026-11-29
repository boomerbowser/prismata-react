'use client';
/* Demo: Breadcrumbs, full and collapsed. */
import { Breadcrumbs, Stack } from '@prismata/react';

const trail = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'meridian', label: 'Meridian', href: '#meridian' },
  { id: 'reports', label: 'Reports', href: '#reports' },
  { id: 'q3', label: 'Third quarter' },
];

export default function Trail() {
  return (
    <Stack gap="md">
      <Breadcrumbs items={trail} label="Report location" />
      <Breadcrumbs items={trail} maxItems={3} label="Report location, collapsed" />
    </Stack>
  );
}
