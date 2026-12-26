'use client';

/* BulletChart: a measure against a target and qualitative ranges.
 *
 * `role="meter"` with the target stated in text, as the catalogue requires. This
 * is what separates it from a progress bar: a bullet chart is a reading against
 * a target. "62" alone tells a reader nothing, and "62 of a target of 80, in
 * the acceptable band" is what the chart shows.
 *
 * "The target is a crisp marker, not a bar." A bar drawn to the target would be
 * a second measurement, and the eye would compare two lengths instead of a
 * length against a line. The marker is the full height of the row and is the
 * one part of the chart that never has a material.
 *
 * "Haze range bands" are the qualitative ranges behind the measure. Each is a
 * step of Prismata's intensity ramp, so "acceptable" and "good" read as a scale.
 */
import { type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../styles/cx.js';
import styles from './BulletChart.module.scss';

export interface BulletRange {
  /** Where this band ends. The first starts at the chart's minimum. */
  to: number;
  /** What the band is called. Required: a band with no name is a colour. */
  name: string;
}

export interface BulletChartProps {
  /** What is measured. */
  label: ReactNode;
  /** `null` when nothing has been measured yet: the ranges and the target still show. */
  value: number | null;
  target: number;
  min?: number;
  max?: number;
  /** Bands from worst to best, in order. */
  ranges?: readonly BulletRange[];
  /** What the target is called beside the title. */
  targetLabel?: string;
  format?: (value: number) => string;
  /** What it says with nothing measured. */
  emptyLabel?: string;
  className?: string;
}

export function BulletChart({
  label, value, target, min = 0, max = 100, ranges = [],
  format = (v) => String(v), targetLabel = 'Target', emptyLabel = 'No measure yet: ranges and target only', className,
}: BulletChartProps): ReactNode {
  const span = max - min || 1;
  const at = (v: number) => `${Math.min(100, Math.max(0, ((v - min) / span) * 100))}%`;
  const band = value === null ? undefined : ranges.find((range) => value <= range.to);
  const text = value === null ? emptyLabel : `${format(value)} of a target of ${format(target)}`
    + (band ? `, ${band.name}` : '');

  return (
    <div className={cx(styles['bullet'], className)}>
      <span className={styles['heading']}>
        <span className={styles['label']}>{label}</span>
        <span className={styles['targetLabel']}>{`${targetLabel} ${format(target)}`}</span>
      </span>
      <div
        className={styles['track']}
        role="meter"
        aria-valuenow={value ?? min}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={text}
        aria-label={typeof label === 'string' ? label : undefined}
      >
        {ranges.map((range, index) => (
          <span
            key={range.name}
            className={styles['range']}
            style={{
              '--range-from': at(ranges[index - 1]?.to ?? min),
              '--range-to': at(range.to),
              '--range-strength': `${Math.round(100 - (50 * (ranges.length - 1 - index)) / Math.max(1, ranges.length - 1))}%`,
            } as CSSProperties}
          />
        ))}
        {value === null ? null : <span className={styles['measure']} style={{ '--measure-to': at(value) } as CSSProperties} />}
        <span className={styles['target']} style={{ '--target-at': at(target) } as CSSProperties} />
      </div>
      {/* The reading as text. It is shown as well as announced, because a bar
          alone cannot state the target. */}
      <span className={styles['reading']}>{text}</span>
    </div>
  );
}
