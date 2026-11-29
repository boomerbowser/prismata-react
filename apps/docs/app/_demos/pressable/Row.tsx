'use client';
/* Demo: Pressable giving a custom element button behaviour. */
import { useState } from 'react';
import { Card, Pressable, Stack, Text } from '@prismata/react';

export default function Row() {
  const [count, setCount] = useState(0);
  return (
    <Stack gap="sm" align="start">
      <Pressable onPress={() => setCount((n) => n + 1)}>
        <Card><Text>Press me with a pointer, Enter or Space</Text></Card>
      </Pressable>
      <Text>Pressed {count} times.</Text>
    </Stack>
  );
}
