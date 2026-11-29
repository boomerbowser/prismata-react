'use client';
/* Demo: Aspect ratio reserving space before its content. */
import { AspectRatio, Card, Center, Text } from '@prismata/react';

export default function Media() {
  return (
    <div style={{ inlineSize: 'min(100%, 420px)' }}>
      <AspectRatio ratio="16 / 9">
        <Card aria-label="Video">
          <Center><Text>16 by 9</Text></Center>
        </Card>
      </AspectRatio>
    </div>
  );
}
