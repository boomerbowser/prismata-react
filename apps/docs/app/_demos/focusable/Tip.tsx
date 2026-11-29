'use client';
/* Demo: Focusable making a non-interactive element reachable for a tooltip. */
import { Focusable, Text, Tooltip, TooltipTrigger } from '@prismata/react';

export default function Tip() {
  return (
    <TooltipTrigger>
      <Focusable><Text as="span" decoration="underline">Net revenue</Text></Focusable>
      <Tooltip>Revenue after refunds and fees</Tooltip>
    </TooltipTrigger>
  );
}
