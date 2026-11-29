'use client';
/* Demo: tabs. Selection travels between tabs as one pill. */
import { Tabs, Text } from '@prismata/react';

export default function Basic() {
  return (
    <Tabs
      label="Project"
      items={[
        { id: 'overview', label: 'Overview', content: <Text>Status, owners and the next milestone.</Text> },
        { id: 'activity', label: 'Activity', content: <Text>Everything that changed this week.</Text> },
        { id: 'files', label: 'Files', content: <Text>Twelve files, two shared with you.</Text> },
        { id: 'settings', label: 'Settings', content: <Text>Access, notifications and archiving.</Text> },
      ]}
    />
  );
}
