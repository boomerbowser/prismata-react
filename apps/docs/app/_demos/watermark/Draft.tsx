'use client';
/* Demo: Watermark over content. */
import { Card, Text, Watermark } from '@prismata/react';

export default function Draft() {
  return (
    <Watermark text="Draft">
      <Card aria-label="Contract"><Text>This agreement is between Meridian Digital and the customer named below. It takes effect on signature.</Text></Card>
    </Watermark>
  );
}
