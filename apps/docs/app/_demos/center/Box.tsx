'use client';
/* Demo: Center in a fixed-height box. */
import { Center, Loader } from '@prismata/react';

export default function Box() {
  return (
    <Center style={{ blockSize: 160 }}>
      <Loader label="Loading the report" />
    </Center>
  );
}
