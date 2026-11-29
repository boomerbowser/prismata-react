'use client';
/* Demo: JSON input that formats and reports parse errors. */
import { JsonInput } from '@prismata/react';

export default function Config() {
  return (
    <JsonInput
      label="Webhook payload"
      description="Checked when you leave the field."
      rows={6}
      defaultValue={'{"event":"report.ready","retries":3}'}
    />
  );
}
