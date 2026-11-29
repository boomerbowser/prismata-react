'use client';
/* Demo: Spark line beside a figure. */
import { Group, SparkLine, Text } from '@prismata/react';

export default function Inline() {
  return (
    <Group gap="sm" align="center">
      <Text weight="strong">€1.15m</Text>
      <SparkLine values={[0.82, 0.9, 0.88, 0.97, 1.02, 1.15]} summary="Rising for six months" />
    </Group>
  );
}
