'use client';
/* Demo: QR code with its value as text. */
import { QRCode } from '@prismata/react';

export default function Link() {
  return <QRCode value="https://prismata-react.vercel.app" caption="Open the documentation on your phone" />;
}
