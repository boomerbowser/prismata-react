'use client';
/* Demo: a disabled tab stays in the list and is skipped by the arrow keys. */
import { Tabs, Text } from '@prismata/react';

export default function Disabled() {
  return (
    <Tabs
      label="Report"
      labelVisible
      items={[
        { id: 'summary', label: 'Summary', content: <Text>Revenue rose 4% on the quarter.</Text> },
        { id: 'detail', label: 'Detail', content: <Text>By region and by product line.</Text> },
        { id: 'forecast', label: 'Forecast', content: <Text>Available after the quarter closes.</Text>, isDisabled: true },
      ]}
    />
  );
}
