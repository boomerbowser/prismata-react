'use client';
/* Demo: one code, for the page's live controls. */
import { Code } from '@prismata/react';

export default function Play() {
  return <Code block copyable copyLabel="Copy the provider">{'<PrismataProvider palette="prism" mode="system">'}</Code>;
}
