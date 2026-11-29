'use client';
/* Demo: Nested providers: a dark region in any page. */
import { Button, Card, Group, PrismataProvider, Text } from '@prismata/react';

export default function Scopes() {
  return (
    <Group gap="md" wrap>
      <PrismataProvider palette="cobalt" mode="light">
        <Card aria-label="Cobalt, light"><Group gap="sm" align="center"><Text>Cobalt, light</Text><Button variant="primary">Save</Button></Group></Card>
      </PrismataProvider>
      <PrismataProvider palette="fuchsia" mode="dark">
        <Card aria-label="Fuchsia, dark"><Group gap="sm" align="center"><Text>Fuchsia, dark</Text><Button variant="primary">Save</Button></Group></Card>
      </PrismataProvider>
    </Group>
  );
}
