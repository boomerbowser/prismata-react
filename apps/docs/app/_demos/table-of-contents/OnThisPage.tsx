'use client';
/* Demo: Table of contents with the active entry marked. */
import { useState } from 'react';
import { TableOfContents } from '@prismata/react';

export default function OnThisPage() {
  const [active, setActive] = useState('install');
  return (
    <TableOfContents
      label="Guide contents"
      activeId={active}
      onNavigate={setActive}
      entries={[
        { id: 'install', label: 'Install', level: 2 },
        { id: 'stylesheets', label: 'Stylesheets', level: 3 },
        { id: 'provider', label: 'The provider', level: 2 },
        { id: 'next-steps', label: 'Next steps', level: 2 },
      ]}
    />
  );
}
