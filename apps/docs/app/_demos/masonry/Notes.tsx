'use client';
/* Demo: Masonry packing cards of unequal height. */
import { Card, Masonry, Text } from '@prismata/react';

const notes = [
  'Ship the new onboarding.',
  'Review the pricing page copy with the team before Friday, and check every number against the billing system.',
  'Book the room.',
  'Ask design for the dark-mode captures of the dashboard, including the empty states and the error screen.',
  'Renew the domain.',
  'Draft the release notes.',
];

export default function Notes() {
  return (
    <Masonry columns={2} columnsMd={3} gap="sm" as="ul">
      {notes.map((n) => (
        <li key={n}><Card aria-label="Note"><Text>{n}</Text></Card></li>
      ))}
    </Masonry>
  );
}
