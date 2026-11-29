'use client';
/* Demo: Loader shapes. */
import { Group, Loader } from '@prismata/react';

export default function Variants() {
  return (
    <Group gap="xl" align="center">
      <Loader label="Loading reports" />
      <Loader label="Loading" variant="dots" hideLabel />
      <Loader label="Loading" variant="bars" hideLabel />
      <Loader label="Loading" variant="pulse" size="large" hideLabel />
    </Group>
  );
}
