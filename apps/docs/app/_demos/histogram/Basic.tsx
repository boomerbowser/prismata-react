'use client';
/* Demo: Histogram of order values. */
import { Histogram } from '@prismata/react';

const values = [12, 18, 22, 25, 27, 31, 33, 35, 36, 38, 41, 42, 44, 47, 52, 55, 58, 63, 71, 88, 95, 120];

export default function Basic() {
  return <Histogram label="Order values" values={values} bins={6} format={(v) => `€${v}`} />;
}
