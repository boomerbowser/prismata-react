'use client';
/* Demo: Tooltip on an icon button. */
import { IconButton, Tooltip, TooltipTrigger } from '@prismata/react';

export default function Refresh() {
  return (
    <TooltipTrigger>
      <IconButton label="Refresh" icon={<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 11-3-6.7M21 4v5h-5" /></svg>} />
      <Tooltip>Fetch the latest from the server</Tooltip>
    </TooltipTrigger>
  );
}
