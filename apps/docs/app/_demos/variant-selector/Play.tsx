'use client';
/* Demo: one variant selector, for the page's live controls. */
import { VariantSelector } from '@prismata/react';

export default function Play() {
  return (
    <VariantSelector label="Frame" defaultValue="oak" variants={[
      { value: 'oak', label: 'Oak', swatch: '#C8A27A' },
      { value: 'black', label: 'Black', swatch: '#1E1E24' },
      { value: 'white', label: 'White', swatch: '#F4F2EE' },
    ]} />
  );
}
