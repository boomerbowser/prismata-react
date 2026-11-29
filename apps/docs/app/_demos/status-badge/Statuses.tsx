'use client';
/* Demo: Status badges. */
import { Group, StatusBadge } from '@prismata/react';

export default function Statuses() {
  return (
    <Group gap="sm">
      <StatusBadge status="success">Ready</StatusBadge>
      <StatusBadge status="attention">Review needed</StatusBadge>
      <StatusBadge status="danger">Failed</StatusBadge>
      <StatusBadge status="info">Scheduled</StatusBadge>
      <StatusBadge status="neutral">Draft</StatusBadge>
    </Group>
  );
}
