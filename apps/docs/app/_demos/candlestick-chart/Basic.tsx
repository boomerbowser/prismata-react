'use client';
/* Demo: Candlestick chart. */
import { CandlestickChart } from '@prismata/react';

export default function Basic() {
  return (
    <CandlestickChart
      label="Share price, last five days"
      format={(v) => `€${v.toFixed(2)}`}
      candles={[
        { period: 'Mon', open: 41.2, high: 42.8, low: 40.9, close: 42.5 },
        { period: 'Tue', open: 42.5, high: 43.1, low: 41.7, close: 41.9 },
        { period: 'Wed', open: 41.9, high: 42.4, low: 40.6, close: 40.8 },
        { period: 'Thu', open: 40.8, high: 42.0, low: 40.5, close: 41.8 },
        { period: 'Fri', open: 41.8, high: 43.6, low: 41.6, close: 43.4 },
      ]}
    />
  );
}
