'use client';
/* Demo: Workspace with a focused pane. */
import { useState } from 'react';
import { Button, Text, Workspace } from '@prismata/react';

export default function Panes() {
  const [focused, setFocused] = useState<string | null>(null);
  return (
    <Workspace
      focused={focused}
      panes={[
        { id: 'files', label: 'Files', children: <Text>report.md, data.csv</Text> },
        { id: 'editor', label: 'Editor', children: <Button onPress={() => setFocused(focused ? null : 'editor')}>{focused ? 'Show all panes' : 'Focus the editor'}</Button> },
        { id: 'preview', label: 'Preview', children: <Text>The rendered report.</Text> },
      ]}
    />
  );
}
