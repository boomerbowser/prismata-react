'use client';

/* ChartSurface is the frame every chart in this library draws into.
 *
 * "Every chart owes a text equivalent of its data, so the chart is never the
 * only representation." This component exists for that sentence,
 * and it is not optional: `table` is a required prop, and no chart below it
 * renders a table of its own. If a chart could be drawn without one, eventually
 * one would be.
 *
 * The table is folded away behind a disclosure, which has a cost. A closed
 * `<details>` keeps its content out of the accessibility tree as well as off the
 * screen, so the numbers are one action away. Keeping the table always in the
 * tree, as `Spoiler` does, suits six paragraphs but not this: a two-hundred-point
 * scatter read out in full as a table buries the reader. One action is
 * acceptable because the control is in the tab order, immediately after the
 * plot, and named for what it opens.
 *
 * It is a Resin frame, because a chart answers hover and focus, holding the title and a
 * Haze plot one nest floor inside it (build.js chartFrame). `framed={false}` leaves the
 * frame to whatever the chart already sits in.
 *
 * The surface owns the figure and its caption, the Haze plot fill, the measured
 * box, the axis gutters, the legend and tooltip slots, and the empty and loading
 * states. It does not own scales, axis ticks or marks. Those differ per chart
 * and are drawn by the child, which is given the frame.
 *
 * The plot is one tab stop. Marks inside it use a roving tabindex. See
 * `useMarkNavigation`, which explains why two hundred scatter points are not two
 * hundred stops.
 */
import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { ChartLegendPlace } from '../ChartLegend/ChartLegend.js';
import { SkeletonBox } from '../Skeleton/Skeleton.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { useFramePlace } from '../../surfaces/framePlace.js';
import { cx } from '../../styles/cx.js';
import { useChartFrame } from '../../charts/useChartFrame.js';
import { useDatumState } from '../../charts/useDatumState.js';
import type { ChartFrame, ChartInsets, ChartTableData } from '../../charts/types.js';
import styles from './ChartSurface.module.scss';

/* The board's insets, from the plot's own edges (build.js chartFrame, chartGrid): 16 above
   and below and 24 at the sides, with 40 more for the value labels at the start and 26 for
   the category labels under the marks. A default and not a token, because it depends on the
   caller's own tick text: four-digit currency needs a wider start than percentages. */
const INSETS: ChartInsets = { top: 22, right: 24, bottom: 42, left: 64 };

export interface ChartSurfaceProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** What the chart is of. Becomes the figure's caption and its accessible name. */
  label: ReactNode;
  /** A sentence under the caption, for what the title cannot carry. */
  description?: ReactNode;
  /**
   * The same data as text. It is required because a chart is a second
   * representation of something, and this is the first.
   */
  table: ChartTableData;
  /** Height of the drawn area, in pixels. The width is measured. */
  height?: number;
  /** Extra room for axis labels, over the defaults. */
  insets?: Partial<ChartInsets>;
  /** Rendered above the plot, usually a `ChartLegend`. */
  legend?: ReactNode;
  /**
   * Rendered over the plot, positioned by the chart.
   *
   * As a function it is called with the measured frame after `children`, in the
   * same render pass. Charts rely on that order. The positions a tooltip is
   * placed at are computed while the marks are drawn, and a chart hands them
   * across in a ref so it does not build its scales twice.
   */
  tooltip?: ReactNode | ((frame: ChartFrame) => ReactNode);
  /** Nothing to draw yet. The caption, the frame and the control all stay. */
  loading?: boolean;
  /** Nothing to draw, and nothing coming. */
  empty?: boolean;
  /** What the empty state says, and what to do about it. */
  emptyLabel?: ReactNode;
  emptyHint?: ReactNode;
  /** Draw the Resin frame. Left out, a chart draws one unless what holds it already has. */
  framed?: boolean;
  /** What the control says. */
  tableLabel?: string;
  hideTableLabel?: string;
  /** Draws the marks. Given the measured frame. */
  children?: (frame: ChartFrame) => ReactNode;
}

export function ChartSurface({
  label, description, table, height = 260, insets, legend, tooltip,
  loading = false, empty = false, emptyLabel = 'No data for this range', emptyHint = 'Pick another period', framed: asked,
  tableLabel = 'Show as table', hideTableLabel = 'Hide table',
  className, children, ...props
}: ChartSurfaceProps): ReactNode {
  const { isFramed, fill } = useFramePlace('pr-haze');
  const framed = asked ?? isFramed;
  const id = useId();
  const gutters: ChartInsets = { ...INSETS, ...insets };
  const [ref, frame] = useChartFrame(height, gutters);
  const datum = useDatumState();
  const state = loading ? 'loading' : empty ? 'empty' : 'at-rest';

  return (
    <figure
      {...props}
      aria-labelledby={`${id}-caption`}
      data-state={state}
      className={cx(framed ? 'pr-resin panel' : undefined, styles['surface'], framed ? styles['framed'] : undefined, className)}
    >
      <figcaption className={styles['caption']} id={`${id}-caption`}>
        <span className={styles['title']}>{label}</span>
        {description ? <span className={styles['description']}>{description}</span> : null}
      </figcaption>

      {legend ? <ChartLegendPlace.Provider value="chart"><div className={styles['legend']}>{legend}</div></ChartLegendPlace.Provider> : null}

      <div className={cx(fill ?? 'pr-haze', styles['plot'])} ref={ref} {...datum.plotProps}>
        {/* `group`, not `img`. `img` is a leaf, so everything inside it,
            including the marks a keyboard moves between, stops being reachable.
            `group` takes the chart's name and lets its children keep theirs, so
            tabbing into the plot announces what is being plotted and then what
            is under the cursor. With nothing drawn, there is nothing to name. */}
        <svg
          className={styles['canvas']}
          width={frame.width}
          height={frame.height}
          viewBox={`0 0 ${frame.width} ${frame.height}`}
          {...(empty || loading
            ? { 'aria-hidden': true }
            : { role: 'group', 'aria-labelledby': `${id}-caption` })}
        >
          {empty || loading ? null : children?.(frame)}
        </svg>
        <span ref={datum.layer} aria-hidden="true" className={styles['datum']} />
        {empty ? (
          <div className={styles['empty']}>
            <p className={styles['emptyTitle']}>{emptyLabel}</p>
            {emptyHint ? <p className={styles['emptyHint']}>{emptyHint}</p> : null}
          </div>
        ) : null}
        {/* Three bones where the marks will stand (build.js chartSurfaceCell). The plot is
            held at its size, so the page does not jump when the numbers arrive. */}
        {loading ? (
          <>
            <VisuallyHidden role="status">Loading</VisuallyHidden>
            <div aria-hidden="true" className={cx('pr-skeleton', styles['bones'])}>
              {[0.5, 0.8, 0.35].map((share, at) => (
                <SkeletonBox key={share} className={cx('pr-skeleton-item', styles['bone'])} style={{ blockSize: `${share * 100}%`, '--pr-shape-left': `${at * 72}px` } as React.CSSProperties} />
              ))}
            </div>
          </>
        ) : null}
        {empty || loading ? null : typeof tooltip === 'function' ? tooltip(frame) : tooltip}
      </div>

      <ChartTable
        data={table}
        id={`${id}-table`}
        showLabel={tableLabel}
        hideLabel={hideTableLabel}
      />
    </figure>
  );
}

interface ChartTableProps {
  data: ChartTableData;
  id: string;
  showLabel: string;
  hideLabel: string;
}

/* `<details>` instead of a button and a piece of state. Opening and closing is
   platform behaviour, the summary is a real control with a real expanded state
   without any `aria-expanded` written here, and find-in-page reaches inside it
   in engines that have shipped that. The cost is described above. */
function ChartTable({ data, id, showLabel, hideLabel }: ChartTableProps): ReactNode {
  return (
    <details className={styles['disclosure']} id={id}>
      <summary className={styles['summary']}>
        <span className={styles['summaryShow']}>{showLabel}</span>
        <span className={styles['summaryHide']}>{hideLabel}</span>
      </summary>
      <div className={styles['tableScroll']}>
        <table className={styles['table']}>
          {data.caption ? <caption className={styles['tableCaption']}>{data.caption}</caption> : null}
          <thead>
            <tr>
              {data.columns.map((column) => <th key={column} scope="col">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, index) => (
              // eslint-disable-next-line react/no-array-index-key -- a row is its position
              <tr key={index}>
                {row.map((cell, column) => (column === 0
                  // eslint-disable-next-line react/no-array-index-key -- as above
                  ? <th key={column} scope="row">{cell}</th>
                  // eslint-disable-next-line react/no-array-index-key -- as above
                  : <td key={column}>{cell === null ? '—' : cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
