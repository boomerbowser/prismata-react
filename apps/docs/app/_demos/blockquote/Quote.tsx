'use client';
/* Demo: Blockquote with attribution and source. */
import { Blockquote } from '@prismata/react';

export default function Quote() {
  return (
    <Blockquote attribution="W3C" source="Understanding Success Criterion 1.4.1" sourceUrl="https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html">
      Color is not used as the only visual means of conveying information.
    </Blockquote>
  );
}
