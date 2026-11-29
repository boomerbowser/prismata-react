'use client';
/* Demo: Card as named content. */
import { Button, Card, Group, Stack, Text, Title } from '@prismata/react';

export default function Content() {
  return (
    <Card aria-labelledby="demo-card-title" style={{ maxInlineSize: 360 }}>
      <Stack gap="sm">
        <Title id="demo-card-title" level={2}>Quarterly report</Title>
        <Text>Revenue is up 12% on the last quarter. Three regions are still to report.</Text>
        <Group gap="sm"><Button variant="primary">Open</Button><Button variant="quiet">Share</Button></Group>
      </Stack>
    </Card>
  );
}
