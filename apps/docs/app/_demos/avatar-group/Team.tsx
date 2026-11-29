'use client';
/* Demo: Avatar group with an overflow. */
import { Avatar, AvatarGroup } from '@prismata/react';

export default function Team() {
  return (
    <AvatarGroup label="Editors" max={3}>
      {['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra'].map((n) => (
        <Avatar key={n} name={n} />
      ))}
    </AvatarGroup>
  );
}
