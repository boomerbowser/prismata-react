'use client';
/* Demo: Code block with a language and copy. */
import { CodeBlock } from '@prismata/react';

export default function Install() {
  return (
    <CodeBlock language="tsx" label="app/providers.tsx">
      {`import { PrismataProvider } from '@prismata/react';

export function Providers({ children }) {
  return <PrismataProvider palette="prism" mode="system">{children}</PrismataProvider>;
}`}
    </CodeBlock>
  );
}
