'use client';
/* Motion specimen: the travelling selection pill, played on /components/tabs. */
import { Tabs, Text } from '@prismata/react';

export default function Travel() {
  return (
    <Tabs
      label="Travel"
      items={['Day', 'Week', 'Month', 'Year'].map((d) => ({ id: d, label: d, content: <Text>{d} view</Text> }))}
    />
  );
}
