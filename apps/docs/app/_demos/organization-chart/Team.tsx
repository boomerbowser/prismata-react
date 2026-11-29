'use client';
/* Demo: Organisation chart. */
import { OrganizationChart } from '@prismata/react';

export default function Team() {
  return (
    <OrganizationChart
      label="Design team"
      defaultExpandedKeys={['lead']}
      items={[
        { id: 'lead', name: 'Grace Hopper', role: 'Head of design', children: [
          { id: 'sys', name: 'Ada Lovelace', role: 'Design systems' },
          { id: 'res', name: 'Alan Turing', role: 'Research' },
        ] },
      ]}
    />
  );
}
