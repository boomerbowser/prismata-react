'use client';

/* GeoMap shows values by region on a projected map.
 *
 * "Regions are reachable by keyboard and state their name and value; a table
 * equivalent is required." On a map the picture carries the identity of each
 * mark as well as its value, and a reader who cannot see it cannot tell which
 * shape is which. So every region is a mark that names itself, and the table
 * lists every region whether or not the join found a value for it.
 *
 * The topology and the join are the caller's, as the catalogue says. A
 * component that shipped a world outline would ship one political opinion
 * about borders and names to every product that used it. So `features` is
 * GeoJSON the product chose, and `values` is keyed by whatever property of it
 * the product joins on.
 *
 * A region is the first series as a tint, stronger as its value rises, with no
 * steps: a region prints no number, so there is no ink to measure against one.
 */
import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';
import { geoMercator, geoNaturalEarth1, geoArea, geoPath, type GeoProjection } from 'd3-geo';
import { ChartSurface, type ChartSurfaceProps } from '../ChartSurface/ChartSurface.js';
import { useMarkNavigation } from '../../charts/useMarkNavigation.js';
import { intensityShare, regionStrength } from '../../charts/intensity.js';
import { cx } from '../../styles/cx.js';
import styles from './GeoMap.module.scss';

/* Structural only: the component reads an id and a name from each feature and
   hands the rest to `d3-geo`, so a caller's own GeoJSON types pass through. */
export interface GeoFeature {
  type: string;
  id?: string | number;
  properties?: Record<string, unknown> | null;
  geometry: unknown;
}

export type GeoProjectionName = 'mercator' | 'naturalEarth';

export interface GeoMapProps extends Omit<ChartSurfaceProps, 'children' | 'table'> {
  features: readonly GeoFeature[];
  /** Value per region, keyed the way `keyOf` reads a feature. */
  values: Readonly<Record<string, number>>;
  /** How a feature is identified. Its `id` by default. */
  keyOf?: (feature: GeoFeature) => string;
  /** How a region reads. Its key by default. */
  nameOf?: (feature: GeoFeature) => string;
  projection?: GeoProjectionName;
  domain?: [number, number];
  /** What the pale end of the scale is called. */
  lowLabel?: string;
  format?: (value: number) => string;
  table?: ChartSurfaceProps['table'];
}

const PROJECTIONS: Record<GeoProjectionName, () => GeoProjection> = {
  mercator: geoMercator,
  naturalEarth: geoNaturalEarth1,
};

/* GeoJSON winds a shape's outer ring one way (RFC 7946) and D3 reads it the other, so an
   ordinary file draws every region as the whole world less that region. A region is never
   more than half the globe: one that claims to be is turned round. */
function wound(feature: GeoFeature): GeoFeature {
  if (geoArea(feature as never) <= 2 * Math.PI) return feature;
  const turn = (rings: number[][][]): number[][][] => rings.map((ring) => [...ring].reverse());
  const shape = feature.geometry as { type: string; coordinates: unknown };
  const coordinates = shape.type === 'Polygon' ? turn(shape.coordinates as number[][][])
    : shape.type === 'MultiPolygon' ? (shape.coordinates as number[][][][]).map(turn) : shape.coordinates;
  return { ...feature, geometry: { ...shape, coordinates } };
}

export function GeoMap({
  features, values,
  keyOf = (feature) => String(feature.id ?? ''),
  nameOf = (feature) => String(feature.properties?.['name'] ?? feature.id ?? ''),
  projection = 'naturalEarth', lowLabel = 'Low', domain, format = (value) => String(value),
  table, className, height = 320, ...surface
}: GeoMapProps): ReactNode {
  const marks = useMarkNavigation(features.length);
  const ramp = useId();
  const numbers = Object.values(values);
  const [low, high] = domain ?? [Math.min(0, ...numbers), Math.max(1, ...numbers)];

  /* Regions in a stable order, so the arrow keys walk the map the same way
     twice and the table reads in the same order as the keyboard. */
  const ordered = useMemo(
    () => [...features].sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
    [features, nameOf],
  );

  return (
    <ChartSurface
      {...surface}
      height={height}
      insets={{ top: 16, right: 24, bottom: 44, left: 24 }}
      table={table ?? {
        columns: ['Region', 'Value'],
        rows: ordered.map((feature) => {
          const value = values[keyOf(feature)];
          return [nameOf(feature), value === undefined ? null : format(value)];
        }),
      }}
      empty={surface.empty ?? features.length === 0}
      className={cx(styles['chart'], className)}
    >
      {(frame) => {
        const { inner } = frame;
        const drawn = ordered.map(wound);
        const project = PROJECTIONS[projection]().fitSize(
          [Math.max(1, inner.width), Math.max(1, inner.height)],
          { type: 'FeatureCollection', features: drawn as never[] } as never,
        );
        const path = geoPath(project);

        return (
          <g transform={`translate(${inner.x},${inner.y})`} {...marks.containerProps}>
            {drawn.map((feature, index) => {
              const value = values[keyOf(feature)];
              const missing = value === undefined;
              /* Nought is nothing happening here, and not the least of what happened. */
              const empty = missing || value <= 0;
              const share = empty ? 0 : intensityShare(value, low, high);
              return (
                <g
                  key={keyOf(feature) || nameOf(feature)}
                  {...marks.markProps(index)}
                  role="graphics-symbol"
                  aria-label={`${nameOf(feature)}, ${value === undefined ? 'no value' : format(value)}`}
                  className={styles['region']}
                  data-empty={empty ? '' : undefined}
                  data-missing={missing ? '' : undefined}
                  style={{
                    '--region-strength': String(regionStrength(share)),
                    '--cell-strength': String(share),
                  } as CSSProperties}
                >
                  <path className={styles['shape']} d={path(feature as never) ?? ''} />
                </g>
              );
            })}
            {/* The scale the regions are read against, low to high (build.js geoCell). */}
            <g aria-hidden="true" transform={`translate(${inner.width - 48},${inner.height + 16})`}>
              <text className={styles['scale']} x={-8} y={4} textAnchor="end" dominantBaseline="middle">{lowLabel}</text>
              <defs>
                <linearGradient id={ramp}>
                  <stop className={styles['stop']} offset="0" stopOpacity={regionStrength(0)} />
                  <stop className={styles['stop']} offset="1" stopOpacity={regionStrength(1)} />
                </linearGradient>
              </defs>
              <rect fill={`url(#${ramp})`} x={0} y={0} width={48} height={8} rx={4} />
            </g>
          </g>
        );
      }}
    </ChartSurface>
  );
}
