'use client';
/* Demo: Rolling number. */
import { useState } from 'react';
import { Button, Group, RollingNumber } from '@prismata/react';

export default function Counter() {
  const [n, setN] = useState(1280);
  return (
    <Group gap="md" align="center">
      <RollingNumber value={n} description="Active users" />
      <Button onPress={() => setN((v) => v + Math.round(Math.random() * 200))}>Add users</Button>
    </Group>
  );
}
