'use client';
/* Demo: Selectable and removable chips. */
import { useState } from 'react';
import { Chip, Group } from '@prismata/react';

export default function Filters() {
  const [tags, setTags] = useState(['Open', 'Assigned to me', 'This week']);
  return (
    <Group gap="sm">
      <Chip isSelectable defaultSelected>Unread</Chip>
      <Chip isSelectable>Starred</Chip>
      {tags.map((t) => (
        <Chip key={t} onRemove={() => setTags(tags.filter((x) => x !== t))} removeLabel={`Remove the ${t} filter`}>{t}</Chip>
      ))}
    </Group>
  );
}
