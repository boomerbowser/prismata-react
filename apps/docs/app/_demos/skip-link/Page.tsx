'use client';
/* Demo: Skip link, the first focusable thing on a page. Press Tab in the
   preview to see it. */
import { Anchor, Group, SkipLink, Stack, Text, Title } from '@prismata/react';

export default function Page() {
  return (
    <>
      <SkipLink targetId="demo-main">Skip to content</SkipLink>
      <Stack gap="lg" style={{ padding: 24 }}>
        <nav aria-label="Site"><Group gap="md"><Anchor href="#a">Home</Anchor><Anchor href="#b">Reports</Anchor><Anchor href="#c">Settings</Anchor></Group></nav>
        <main id="demo-main" tabIndex={-1}>
          <Title level={1}>Reports</Title>
          <Text>The skip link moved focus here, past the navigation.</Text>
        </main>
      </Stack>
    </>
  );
}
