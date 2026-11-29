'use client';
/* Demo: Variant selector with an unavailable option. */
import { Stack, VariantSelector } from '@prismata/react';

export default function Size() {
  return (
    <Stack gap="md">
      <VariantSelector label="Size" defaultValue="a3" variants={[
        { value: 'a4', label: 'A4' }, { value: 'a3', label: 'A3' }, { value: 'a2', label: 'A2', unavailable: 'Sold out' },
      ]} />
      <VariantSelector label="Frame" shape="swatch" defaultValue="oak" variants={[
        { value: 'oak', label: 'Oak', swatch: '#C8A27A' }, { value: 'black', label: 'Black', swatch: '#1E1E24' }, { value: 'white', label: 'White', swatch: '#F4F2EE' },
      ]} />
    </Stack>
  );
}
