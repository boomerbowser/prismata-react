'use client';
/* Demo: Skeleton until the content arrives. */
import { useState } from 'react';
import { Button, Skeleton, SkeletonBox, Stack, Text } from '@prismata/react';

export default function Profile() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap="md" align="start">
      <Button onPress={() => setLoading((was) => !was)}>{loading ? 'Finish loading' : 'Load again'}</Button>
      <Skeleton
        loading={loading}
        label="Loading the profile"
        placeholder={<Stack gap="xs"><SkeletonBox shape="title" width="40%" /><SkeletonBox width="80%" /><SkeletonBox width="60%" /></Stack>}
      >
        <Stack gap="xs"><Text weight="strong">Ada Lovelace</Text><Text>Design systems, London</Text><Text>Joined in 2024</Text></Stack>
      </Skeleton>
    </Stack>
  );
}
