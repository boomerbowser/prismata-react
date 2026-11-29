'use client';
/* Demo: Loading screen with a placeholder. */
import { LoadingScreen, SkeletonBox, Stack } from '@prismata/react';

export default function Waiting() {
  return (
    <LoadingScreen label="Loading your reports"
      placeholder={<Stack gap="sm" style={{ padding: 24 }}><SkeletonBox shape="title" width="30%" /><SkeletonBox width="90%" /><SkeletonBox width="70%" /></Stack>} />
  );
}
