'use client';
/* Demo: Container at reading width. */
import { Card, Container, Text } from '@prismata/react';

export default function Reading() {
  return (
    <Container width="reading">
      <Card aria-label="Article">
        <Text>A reading column stays near 70 characters wide however wide the window is, with gutters that grow at the sides.</Text>
      </Card>
    </Container>
  );
}
