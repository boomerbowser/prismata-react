'use client';
/* Demo: Scrim over a region, holding a message. */
import { useState } from 'react';
import { Button, Card, Scrim, Stack, Text } from '@prismata/react';

export default function Behind() {
  const [shown, setShown] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setShown(true)}>Show the scrim</Button>
      {shown ? (
        <Scrim>
          <Card aria-label="Paused">
            <Stack gap="sm" align="start">
              <Text>Editing is paused while the file syncs.</Text>
              <Button onPress={() => setShown(false)}>Continue</Button>
            </Stack>
          </Card>
        </Scrim>
      ) : null}
    </Stack>
  );
}
