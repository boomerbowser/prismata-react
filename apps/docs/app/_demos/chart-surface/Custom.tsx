'use client';
/* Demo: Chart surface drawing your own marks. */
import { ChartSurface, seriesColour } from '@prismata/react';

export default function Custom() {
  return (
    <ChartSurface
      label="Target band"
      description="The band the figures should stay within."
      table={{ columns: ['Bound', 'Value'], rows: [['Lower', 40], ['Upper', 70]] }}
      height={200}
    >
      {(frame) => (
        <rect x={frame.inner.x} y={frame.inner.y + frame.inner.height * 0.3} width={frame.inner.width}
          height={frame.inner.height * 0.3} fill={seriesColour(0)} opacity={0.25} />
      )}
    </ChartSurface>
  );
}
