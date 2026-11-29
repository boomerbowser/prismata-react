'use client';
/* Demo: Screen with a header. */
import { Button, Card, PageHeader, Screen, Text } from '@prismata/react';

export default function Reports() {
  return (
    <Screen label="Reports" header={<PageHeader title="Reports" description="Everything published this quarter." actions={<Button variant="primary">New report</Button>} />}>
      <Card><Text>Three reports are ready to review.</Text></Card>
    </Screen>
  );
}
