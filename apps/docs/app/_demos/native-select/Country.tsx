'use client';
/* Demo: Native select. */
import { NativeSelect } from '@prismata/react';

export default function Country() {
  return (
    <NativeSelect label="Country" defaultValue="pt">
      <option value="de">Germany</option>
      <option value="ie">Ireland</option>
      <option value="pt">Portugal</option>
      <option value="es">Spain</option>
    </NativeSelect>
  );
}
