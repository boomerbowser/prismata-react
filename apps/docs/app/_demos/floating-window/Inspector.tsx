'use client';
/* Demo: Floating window that moves and resizes by keyboard. */
import { FloatingWindow, Text } from '@prismata/react';

export default function Inspector() {
  return (
    <FloatingWindow label="Inspector" defaultRect={{ x: 24, y: 24, width: 300, height: 180 }}>
      <Text>Drag the title bar, or focus it and use the arrow keys. Hold Alt to resize.</Text>
    </FloatingWindow>
  );
}
