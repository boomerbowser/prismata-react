'use client';
/* Demo: Global styles paint the document with the scope's foundation. */
import { GlobalStyles, Stack, Text, Title } from '@prismata/react';

export default function Document() {
  return (
    <>
      <GlobalStyles />
      <Stack gap="sm" style={{ padding: 24 }}>
        <Title level={1}>A page on Plastic</Title>
        <Text>The document itself takes the palette’s canvas and text colour. Change the palette in Environment.</Text>
      </Stack>
    </>
  );
}
