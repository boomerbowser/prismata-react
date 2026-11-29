'use client';
/* Demo: Empty and no-results states. */
import { Button, EmptyState, SimpleGrid } from '@prismata/react';

export default function Kinds() {
  return (
    <SimpleGrid minCellWidth="260px" gap="md">
      <EmptyState state="empty" title="No reports yet" actions={<Button variant="primary">Create a report</Button>}>
        Reports you create or are shared with you appear here.
      </EmptyState>
      <EmptyState state="no-results" title="No reports match “Q5”" actions={<Button variant="quiet">Clear the search</Button>}>
        Try another name or a different filter.
      </EmptyState>
    </SimpleGrid>
  );
}
