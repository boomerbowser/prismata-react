'use client';
/* Demo: Reduced effects for a region. */
import { useState } from 'react';
import { Card, Group, ReducedEffects, Switch, Text } from '@prismata/react';

export default function Opaque() {
  const [on, setOn] = useState(true);
  return (
    <Group gap="lg" align="center">
      <Switch isSelected={on} onChange={setOn}>Reduce effects</Switch>
      <ReducedEffects enabled={on}>
        <Card aria-label="Panel"><Text>{on ? 'Opaque, with a stronger border.' : 'Translucent Haze.'}</Text></Card>
      </ReducedEffects>
    </Group>
  );
}
