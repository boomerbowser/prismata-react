'use client';

/* PieChart: parts of a whole as segments.
 *
 * "Each segment is labelled with its value; the total is stated." The second is
 * the one people leave out. A pie asserts that its segments are *the whole of
 * something*, and a reader cannot check that assertion, or notice that 4% is
 * missing, unless the total is written down. So the total is always in the
 * caption area and in the table.
 *
 * Areas are the marks here, so the second channel is the label rather than a
 * pattern; `charts/channel.ts` explains why a label suits an area. Each wedge
 * states its name, its value and its share.
 *
 * The order is the caller's. A pie sorted by size is a different chart from a pie
 * in the caller's order, and a component that re-ordered silently would make
 * "the third segment" mean two things in the picture and in the table.
 */
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { ChartSurface, type ChartSurfaceProps } from '../ChartSurface/ChartSurface.js';
import { ChartTooltip } from '../ChartTooltip/ChartTooltip.js';
import type { ChartFrame } from '../../charts/types.js';
import { seriesColour } from '../../charts/channel.js';
import { useMarkNavigation } from '../../charts/useMarkNavigation.js';
import { useMarkTooltip, type MarkTip } from '../../charts/useMarkTooltip.js';
import { wedges } from '../../charts/Radial.js';
import { cx } from '../../styles/cx.js';
import { useMarkArrival } from '../../charts/useMarkArrival.js';
import styles from './PieChart.module.scss';

export interface PieSlice {
  name: string;
  value: number;
}

export interface PieChartProps extends Omit<ChartSurfaceProps, 'children' | 'table'> {
  slices: readonly PieSlice[];
  /** The hole, as a proportion of the radius. Zero here; the donut sets it. */
  hole?: number;
  /** Drawn in the middle of a donut. Text, never an image. */
  centre?: ReactNode;
  format?: (value: number) => string;
  /** How a share reads. */
  formatShare?: (share: number) => string;
  table?: ChartSurfaceProps['table'];
}

/** How far the segment under the pointer or the keyboard stands out of the circle. */
const OUT = 6;
/** From the circle to the key's marks, and the least width a key can be read in. */
const KEY_GAP = 24;
const KEY_WIDTH = 132;

/* The circle at the start with its key beside it, or in the middle where there is no room
   for a key. The names are on the segments and in the table either way. */
function arrange({ inner }: ChartFrame, wantsKey: boolean): { radius: number; cx: number; key: boolean } {
  const beside = Math.min(inner.height / 2, (inner.width - KEY_GAP - KEY_WIDTH) / 2);
  if (wantsKey && beside >= 48) return { radius: beside, cx: inner.x + beside, key: true };
  const radius = Math.min(inner.width, inner.height) / 2;
  return { radius, cx: inner.x + inner.width / 2, key: false };
}

export function PieChart({
  slices, hole = 0, centre, format = (value) => String(value),
  formatShare = (share) => `${Math.round(share * 100)}%`,
  table, legend, className, height = 260, ...surface
}: PieChartProps): ReactNode {
  const marks = useMarkNavigation(slices.length);
  const arrival = useMarkArrival();
  const tip = useMarkTooltip(marks);
  const tips = useRef<MarkTip[]>([]);
  const total = slices.reduce((sum, one) => sum + Math.max(0, one.value), 0);

  return (
    <ChartSurface
      {...surface}
      height={height}
      /* A circle needs no axis gutters, and keeping the default ones would
         shrink it off-centre. */
      insets={{ top: 16, right: 24, bottom: 16, left: 24 }}
      table={table ?? pieTable(slices, format, formatShare, total)}
      empty={surface.empty ?? slices.length === 0}
      /* The key is beside the circle (build.js pieCell), where each name can carry its
         share. A caller's own legend goes above the plot as on any chart. */
      {...(legend === undefined ? {} : { legend })}
      tooltip={(frame) => {
        const at = tip.index === null ? undefined : tips.current[tip.index];
        const plot = arrange(frame, legend === undefined);
        return (
          <>
            {plot.key ? (
              /* Hidden from assistive technology: every segment already says its name,
                 its value and its share, and the table lists them. */
              <ul aria-hidden="true" className={styles['key']} style={{ '--key-start': `${plot.cx + plot.radius + KEY_GAP}px` } as CSSProperties}>
                {slices.map((slice, index) => (
                  <li key={slice.name} data-raised={tip.shown && tip.index === index ? '' : undefined} className={cx('pr-haze raised', styles['entry'])} style={{ '--series-colour': seriesColour(index) } as CSSProperties}>
                    <span className={styles['mark']} />
                    <span className={styles['name']}>{`${slice.name} ${formatShare(total === 0 ? 0 : Math.max(0, slice.value) / total)}`}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {at ? (
              <ChartTooltip
                shown={tip.shown}
                x={at.x}
                y={at.y}
                bounds={{ width: frame.width, height: frame.height }}
                title={at.title}
                rows={at.rows}
              />
            ) : null}
          </>
        );
      }}
      className={cx(styles['chart'], className)}
    >
      {(frame) => {
        const { inner } = frame;
        const { radius, cx: cx$ } = arrange(frame, legend === undefined);
        const cy = inner.y + inner.height / 2;
        const drawn = wedges(slices, { radius, hole });
        const built: MarkTip[] = [];
        tips.current = built;
        drawn.forEach((wedge) => {
          built[wedge.index] = {
            /* The centroid is relative to the circle's middle; the panel is
               placed in the plot the circle sits in. */
            x: cx$ + wedge.centroid[0],
            y: cy + wedge.centroid[1],
            title: wedge.name,
            rows: [
              { name: 'Value', value: format(wedge.value), index: wedge.index },
              { name: 'Share', value: formatShare(wedge.share) },
            ],
          };
        });

        return (
          <g transform={`translate(${cx$},${cy})`} {...tip.containerProps} ref={arrival as never}>
            {drawn.map((wedge) => (
              <g
                key={wedge.name}
                {...tip.markProps(wedge.index)}
                role="graphics-symbol"
                aria-label={`${wedge.name}, ${format(wedge.value)}, ${formatShare(wedge.share)} of ${format(total)}`}
                className={styles['wedge']}
                /* A segment grows out of the centre, which is this group's own
                   origin: the parent translates to it. Prismata's `mark-in`, once. */
                data-mark-in=""
                data-out={tip.shown && tip.index === wedge.index ? '' : undefined}
                style={{
                  '--series-colour': seriesColour(wedge.index),
                  '--out-x': `${OUT * (wedge.centroid[0] / Math.hypot(...wedge.centroid) || 0)}px`,
                  '--out-y': `${OUT * (wedge.centroid[1] / Math.hypot(...wedge.centroid) || 0)}px`,
                  transformBox: 'view-box',
                  transformOrigin: '0px 0px',
                } as CSSProperties}
              >
                <path data-datum="none" className={styles['fill']} d={wedge.path} />
              </g>
            ))}
            <circle className={styles['ring']} r={radius + 4} />
            {hole > 0 ? <circle className={styles['hub']} r={Math.max(0, radius * hole - 2)} /> : null}
            {centre ? (
              <foreignObject
                className={styles['centre']}
                x={-radius * hole}
                y={-radius * hole}
                width={radius * hole * 2}
                height={radius * hole * 2}
              >
                <div className={styles['centreInner']}>{centre}</div>
              </foreignObject>
            ) : null}
          </g>
        );
      }}
    </ChartSurface>
  );
}

/** The table, with the share and the total both written down. A reader would
 *  otherwise have to work both out from the picture. */
export function pieTable(
  slices: readonly PieSlice[],
  format: (value: number) => string,
  formatShare: (share: number) => string,
  total: number,
): ChartSurfaceProps['table'] {
  return {
    columns: ['Segment', 'Value', 'Share'],
    rows: [
      ...slices.map((slice) => [
        slice.name,
        format(slice.value),
        formatShare(total === 0 ? 0 : Math.max(0, slice.value) / total),
      ]),
      ['Total', format(total), formatShare(1)],
    ],
  };
}
