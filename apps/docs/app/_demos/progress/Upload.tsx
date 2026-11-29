'use client';
/* Demo: Progress, determinate, indeterminate and paused. */
import { Progress, Stack } from '@prismata/react';

export default function Upload() {
  return (
    <Stack gap="md">
      <Progress label="Uploading report.pdf" value={64} valueLabel="64%, about a minute left" />
      <Progress label="Preparing the export" />
      <Progress label="Sync" value={30} state="paused" valueLabel="Paused at 30%" />
    </Stack>
  );
}
