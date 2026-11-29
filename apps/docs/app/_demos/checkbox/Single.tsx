'use client';
/* Demo: Checkbox, including indeterminate. */
import { Checkbox, Stack } from '@prismata/react';

export default function Single() {
  return (
    <Stack gap="sm" align="start">
      <Checkbox defaultSelected>Email me a weekly summary</Checkbox>
      <Checkbox isIndeterminate>Select all reports</Checkbox>
      <Checkbox isDisabled>Archive automatically</Checkbox>
    </Stack>
  );
}
