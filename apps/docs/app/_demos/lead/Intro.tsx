'use client';
/* Demo: Lead under a title. */
import { Lead, Stack, Title } from '@prismata/react';

export default function Intro() {
  return (
    <Stack gap="xs">
      <Title level={2}>Reports</Title>
      <Lead>Everything your team has published, newest first.</Lead>
    </Stack>
  );
}
