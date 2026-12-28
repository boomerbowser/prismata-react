'use client';

/* FunnelChart shows sequential stages narrowing toward an outcome.
 *
 * "Each stage states its absolute and relative value." A stage can be relative
 * to the first stage or to the one before. They are different numbers and
 * people mean different things by "conversion", so both are stated: "412, 34%
 * of the first stage, 68% of the one before".
 *
 * "Stages meet without gaps; labels sit outside when they do not fit." A funnel
 * is a single shape narrowing through its stages, so the stages share edges. A
 * gap between two would suggest something left the funnel other than by not
 * converting.
 *
 * Drawn as horizontal bands and not as a tapering trapezoid. A trapezoid
 * encodes each stage's value in an area, which people read least accurately. A
 * band encodes it in a width, which is a length, and people read lengths most
 * accurately. The outline still narrows, so it still looks like a funnel.
 */
import { type CSSProperties, type ReactNode } from 'react';
import { ChartSurface, type ChartSurfaceProps } from '../ChartSurface/ChartSurface.js';
import { seriesColour } from '../../charts/channel.js';
import { useMarkNavigation } from '../../charts/useMarkNavigation.js';
import { cx } from '../../styles/cx.js';
import styles from './FunnelChart.module.scss';

/** The funnel's part of the plot's width: the board's 140 of 304. */
const SHARE = 0.46;

export interface FunnelStage {
  name: string;
  value: number;
}

export interface FunnelChartProps extends Omit<ChartSurfaceProps, 'children' | 'table'> {
  stages: readonly FunnelStage[];
  format?: (value: number) => string;
  formatShare?: (share: number) => string;
  table?: ChartSurfaceProps['table'];
}

export function FunnelChart({
  stages, format = (value) => String(value),
  formatShare = (share) => `${Math.round(share * 100)}%`,
  table, className, height = 280, ...surface
}: FunnelChartProps): ReactNode {
  const marks = useMarkNavigation(stages.length);
  const first = stages[0]?.value ?? 0;

  return (
    <ChartSurface
      {...surface}
      height={height}
      insets={{ top: 16, right: 24, bottom: 16, left: 24 }}
      table={table ?? {
        columns: ['Stage', 'Value', 'Of the first', 'Of the previous'],
        rows: stages.map((stage, index) => [
          stage.name,
          format(stage.value),
          formatShare(first === 0 ? 0 : stage.value / first),
          index === 0 ? '—' : formatShare(
            (stages[index - 1]?.value ?? 0) === 0 ? 0 : stage.value / stages[index - 1]!.value,
          ),
        ]),
      }}
      empty={surface.empty ?? stages.length === 0}
      className={cx(styles['chart'], className)}
    >
      {(frame) => {
        const { inner } = frame;
        const rows = Math.max(1, stages.length);
        const band = inner.height / rows;
        const widest = Math.max(1, ...stages.map((stage) => stage.value));
        /* The funnel takes the start of the plot and its labels the rest (build.js
           funnelCell), so no label is ever written on a colour or run off the edge. */
        const span = inner.width * SHARE;
        const wide = (stage: FunnelStage | undefined): number => ((stage?.value ?? 0) / widest) * span;

        return (
          <g {...marks.containerProps}>
            {stages.map((stage, index) => {
              const width = wide(stage);
              const next = stages[index + 1] ? wide(stages[index + 1]) : width * 0.9;
              const middle = inner.x + span / 2;
              const y = inner.y + index * band;
              const share = first === 0 ? 0 : stage.value / first;
              const previous = index === 0 ? null
                : (stages[index - 1]?.value ?? 0) === 0 ? 0 : stage.value / stages[index - 1]!.value;
              return (
                <g
                  key={stage.name}
                  {...marks.markProps(index)}
                  role="graphics-symbol"
                  aria-label={`${stage.name}, ${format(stage.value)}, ${formatShare(share)} of the `
                    + `first stage${previous === null ? '' : `, ${formatShare(previous)} of the one before`}`}
                  className={styles['stage']}
                  style={{ '--series-colour': seriesColour(index) } as CSSProperties}
                >
                  {/* Stages meet, and each narrows to the width of the one after it. */}
                  <path
                    data-datum="4 8"
                    className={styles['fill']}
                    d={`M${middle - width / 2},${y}H${middle + width / 2}L${middle + next / 2},${y + band}H${middle - next / 2}Z`}
                  />
                  <text
                    className={styles['label']}
                    x={inner.x + span + 16}
                    y={y + band / 2}
                    dominantBaseline="middle"
                  >
                    <tspan className={styles['name']}>{stage.name}</tspan>
                    <tspan dx={6}>{formatShare(share)}</tspan>
                    {inner.width - span > 220 ? <tspan dx={6} className={styles['figure']}>{format(stage.value)}</tspan> : null}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }}
    </ChartSurface>
  );
}
