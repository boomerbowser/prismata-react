'use client';
/* Demo: Grid with three columns. */
import { Card, Grid, Text } from '@prismata/react';

export default function Columns() {
  return (
    <Grid columns={3} gap="md">
      {['Revenue', 'Orders', 'Returns'].map((label) => (
        <Card key={label} aria-label={label}><Text>{label}</Text></Card>
      ))}
    </Grid>
  );
}
