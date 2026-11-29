'use client';
/* Demo: Avatars with initials, sizes and a decorative one. */
import { Avatar, Group } from '@prismata/react';

export default function People() {
  return (
    <Group gap="md" align="center">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" size="lg" />
      <Avatar name="Katherine Johnson" size="xl" />
    </Group>
  );
}
