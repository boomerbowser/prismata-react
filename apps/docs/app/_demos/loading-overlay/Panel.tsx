'use client';
/* Demo: Loading overlay blocking a region. */
import { useState } from 'react';
import { Button, Card, LoadingOverlay, Stack, Text } from '@prismata/react';

export default function Panel() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setLoading((was) => !was)}>{loading ? 'Finish' : 'Refresh'}</Button>
      <LoadingOverlay loading={loading} label="Refreshing the figures">
        <Card aria-label="Figures"><Text>Revenue €1.15m, orders 5,010, returns 2.4%.</Text></Card>
      </LoadingOverlay>
    </Stack>
  );
}
