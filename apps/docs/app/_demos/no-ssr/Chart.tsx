'use client';
/* Demo: NoSsr with a fallback of the final size. */
import { AspectRatio, NoSsr, SkeletonBox, Text } from '@prismata/react';

export default function Chart() {
  return (
    <AspectRatio ratio="16 / 5" style={{ inlineSize: 'min(100%, 480px)' }}>
      <NoSsr fallback={<SkeletonBox shape="block" height="100%" />}>
        <Text>Rendered in the browser, at {new Date().toLocaleTimeString()}.</Text>
      </NoSsr>
    </AspectRatio>
  );
}
