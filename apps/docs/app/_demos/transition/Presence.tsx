'use client';
/* Demo: Transition presets on presence. */
import { useState } from 'react';
import { Button, Card, Stack, Text, Transition } from '@prismata/react';

export default function Presence() {
  const [shown, setShown] = useState(true);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setShown((was) => !was)}>{shown ? 'Hide' : 'Show'}</Button>
      <Transition isPresent={shown} preset="frost">
        <Card aria-label="Filters"><Text>A Frost panel arriving and leaving with its preset.</Text></Card>
      </Transition>
    </Stack>
  );
}
