'use client';

/* Heatmap shows a matrix of values as cell intensity.
 *
 * "Intensity is paired with a value; colour alone never carries meaning."
 * Every cell is labelled with its number, and every cell's label reads on its
 * own paint, because Prismata's intensity ramp ships the ink for each step. A
 * number written in one colour across a five-step ramp is unreadable at one
 * end of it.
 *
 * "Cells are square with a hairline gap." Square, so a row and a column weigh
 * the same. The gap is Prismata's `--pr-chart-cell-gap`, a gap and not a border
 * for the same reason the pie's separation is.
 *
 * The scale is equal-width buckets, never quantiles. `charts/intensity.ts`
 * explains why this is a correctness requirement.
 */
import { type CSSProperties, type ReactNode } from 'react';
import { ChartSurface, type ChartSurfaceProps } from '../ChartSurface/ChartSurface.js';
import { useMarkNavigation } from '../../charts/useMarkNavigation.js';
import {
  INTENSITY_STEPS, intensityFill, intensityInk, intensityStep,
} from '../../charts/intensity.js';
import { fitting } from '../../charts/Axes.js';
import { chartGeometry } from '../../theme/chartGeometry.js';
import { cx } from '../../styles/cx.js';
import styles from './Heatmap.module.scss';

export interface HeatmapProps extends Omit<ChartSurfaceProps, 'children' | 'table'> {
  /** One row per row label, one value per column. `null` is no measurement. */
  rows: readonly (readonly (number | null)[])[];
  rowLabels: readonly string[];
  columnLabels: readonly string[];
  /** Fix the range, so two heatmaps can be compared. */
  domain?: [number, number];
  format?: (value: number) => string;
  /** Write the number in the cell as well as pairing it in the label. */
  showValues?: boolean;
  table?: ChartSurfaceProps['table'];
}

export function Heatmap({
  rows, rowLabels, columnLabels, domain, format = (value) => String(value),
  showValues = true, table, className, height = 260, ...surface
}: HeatmapProps): ReactNode {
  const values = rows.flat().filter((value): value is number => value !== null);
  const [low, high] = domain ?? [Math.min(0, ...values), Math.max(1, ...values)];
  const marks = useMarkNavigation(rowLabels.length * columnLabels.length, (index, { across, down }) => {
    const wide = columnLabels.length;
    const row = Math.min(rowLabels.length - 1, Math.max(0, Math.floor(index / wide) + down));
    const column = Math.min(wide - 1, Math.max(0, (index % wide) + across));
    return row * wide + column;
  });

  return (
    <ChartSurface
      {...surface}
      height={height}
      insets={{ top: 40, right: 24, bottom: 20, left: 104 }}
      table={table ?? {
        columns: ['Row', ...columnLabels],
        rows: rowLabels.map((label, r) => [
          label,
          ...columnLabels.map((_, c) => {
            const value = rows[r]?.[c];
            return value === null || value === undefined ? null : format(value);
          }),
        ]),
      }}
      empty={surface.empty ?? rowLabels.length === 0}
      className={cx(styles['chart'], className)}
    >
      {(frame) => {
        const { inner } = frame;
        const gap = chartGeometry.cellGap;
        /* Square: the smaller of what a column and a row can have, so a wide
           matrix does not stretch its cells into bars. */
        const side = Math.max(1, Math.min(
          (inner.width - gap * (columnLabels.length - 1)) / columnLabels.length,
          (inner.height - gap * (rowLabels.length - 1)) / rowLabels.length,
        ));

        /* As the axes do: a cell is often narrower than its column's name. */
        const every = fitting(columnLabels.map((label, c) => ({ label, offset: c * (side + gap) })));

        return (
          <>
            <g aria-hidden="true">
              {columnLabels.map((label, c) => (c % every !== 0 ? null : (
                <text
                  key={label}
                  className={styles['axisLabel']}
                  x={inner.x + c * (side + gap) + side / 2}
                  y={inner.y - 8}
                  textAnchor="middle"
                >
                  {label}
                </text>
              )))}
              {rowLabels.map((label, r) => (
                <text
                  key={label}
                  className={styles['axisLabel']}
                  x={24}
                  y={inner.y + r * (side + gap) + side / 2}
                  textAnchor="start"
                  dominantBaseline="middle"
                >
                  {label}
                </text>
              ))}
            </g>
            <g {...marks.containerProps}>
              {rowLabels.map((rowLabel, r) => columnLabels.map((columnLabel, c) => {
                const value = rows[r]?.[c];
                const index = r * columnLabels.length + c;
                const missing = value === null || value === undefined;
                const step = missing ? 0 : intensityStep(value, low, high);
                const x = inner.x + c * (side + gap);
                const y = inner.y + r * (side + gap);
                return (
                  <g
                    key={`${rowLabel}-${columnLabel}`}
                    {...marks.markProps(index)}
                    role="graphics-symbol"
                    aria-label={`${rowLabel}, ${columnLabel}, `
                      + `${value === null || value === undefined ? 'no measurement' : format(value)}`}
                    className={styles['cell']}
                    data-empty={step === 0 ? '' : undefined}
                    data-missing={missing ? '' : undefined}
                    style={{
                      '--cell-fill': intensityFill(step),
                      '--cell-ink': intensityInk(step),
                      /* How strong this cell is, as a fraction. Read only under
                         forced colours, where the ramp is replaced by one colour
                         and the size of the mark carries the intensity. */
                      '--cell-strength': String(step / INTENSITY_STEPS),
                    } as CSSProperties}
                  >
                    <rect data-datum="3 6" className={styles['fill']} x={x} y={y} width={side} height={side} rx={4} />
                    {showValues && value !== null && value !== undefined && side >= 28 ? (
                      <text
                        className={styles['value']}
                        x={x + side / 2}
                        y={y + side / 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {format(value)}
                      </text>
                    ) : null}
                  </g>
                );
              }))}
            </g>
          </>
        );
      }}
    </ChartSurface>
  );
}
