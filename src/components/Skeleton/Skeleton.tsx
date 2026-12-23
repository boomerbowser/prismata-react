'use client';

/* Skeleton.
 *
 * Placeholder shapes matching the layout of content that is loading.
 *
 * It wraps what it is standing in for instead of being rendered in its place.
 * The catalogue asks for "Prismata: fill, sweep, reduced-motion fallback,
 * **resolve transition**", and a skeleton that is swapped out by its caller has
 * already unmounted when the data arrives, so there is nothing left to play
 * `skeleton-resolve` on. The resolve exists only because the skeleton owns the
 * swap.
 *
 * "`aria-hidden` with a live region announcing loading; **must not be read as
 * content**." The shapes carry `aria-hidden`, so a screen reader never meets a
 * paragraph of nothing, and one polite live region says what is loading. There
 * is one region for the whole skeleton, not one per shape, so twelve skeleton
 * lines are not announced twelve times.
 *
 * "Matches the real content's radius and rhythm exactly" is the caller's job,
 * because only the caller knows what is coming. This component provides the
 * material and the shapes.
 */
import {
  forwardRef, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode,
} from 'react';
import { useMotion } from '../../motion/useMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { cx } from '../../styles/cx.js';
import styles from './Skeleton.module.scss';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Still waiting. When this goes false the real content replaces the shapes
   *  and `skeleton-resolve` plays on the swap. */
  loading: boolean;
  /** The placeholder shapes. */
  placeholder: ReactNode;
  /** `stack` lays the shapes in a column. `media` puts the first one, a circle
   *  or a block, beside the rest, as the board's loading row does. */
  layout?: 'stack' | 'media';
  /** What is loading. Announced once, politely. */
  label?: string;
  /** The real thing. */
  children?: ReactNode;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton({
  loading, placeholder, label = 'Loading', layout = 'stack', children, className, ...props
}, ref): ReactNode {
  const [scope, play] = useMotion();
  const waited = useRef(loading);
  /* The region is rendered empty and filled in an effect. Screen readers may
     never announce a live region created with its text already inside it. The
     toast stack is built around the same hazard. */
  const [said, setSaid] = useState('');
  /* Prismata 4.0 (R-8, 02-mechanisms s10): one band crosses the whole group, so the
     shapes are core's .pr-skeleton group, each a .pr-skeleton-item, and each knows
     its offset from the group's start edge (--pr-shape-left), measured when it lays
     out and whenever the group or a shape is resized. */
  const shapes = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const group = shapes.current;
    if (!group) return undefined;
    const measure = () => {
      const g = group.getBoundingClientRect();
      const rtl = getComputedStyle(group).direction === 'rtl';
      for (const shape of Array.from(group.children) as HTMLElement[]) {
        shape.classList.add('pr-skeleton-item');
        const r = shape.getBoundingClientRect();
        shape.style.setProperty('--pr-shape-left', `${Math.round((rtl ? g.right - r.right : r.left - g.left) * 100) / 100}px`);
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    for (const shape of Array.from(group.children)) observer.observe(shape);
    return () => observer.disconnect();
  }, [loading, placeholder]);
  useEffect(() => { setSaid(loading ? label : ''); }, [loading, label]);

  useEffect(() => {
    /* Only on the transition out of loading, and only if there was one. A
       skeleton that was never shown has nothing to resolve from. */
    if (waited.current && !loading) void play('skeleton-resolve');
    waited.current = loading;
  }, [loading, play]);

  return (
    <div {...props} ref={mergeRefs(ref, scope)} className={cx(styles['skeleton'], className)}>
      {loading ? (
        <>
          {/* One region for the whole placeholder, so twelve lines are not
              announced twelve times. */}
          <span role="status" className={styles['announcement']}>{said}</span>
          <div aria-hidden="true" ref={shapes} data-layout={layout} className={cx(styles['shapes'], 'pr-skeleton')}>{placeholder}</div>
        </>
      ) : children}
    </div>
  );
});

export type SkeletonShape = 'text' | 'title' | 'block' | 'circle';

export interface SkeletonBoxProps extends HTMLAttributes<HTMLSpanElement> {
  shape?: SkeletonShape;
  /** Proportion of the line the shape fills. A paragraph's last line is short. */
  width?: string;
  /** For a block or a circle, which has no line height to take. */
  height?: string;
}

/** One placeholder shape. Never rendered outside a `Skeleton`'s `placeholder`,
 *  where the `aria-hidden` that keeps it out of the accessibility tree lives. */
export function SkeletonBox({
  shape = 'text', width, height, className, style, ...props
}: SkeletonBoxProps): ReactNode {
  /* The band is the group's (core's .pr-skeleton), never a sweep per box (R-8). */
  return (
    <span
      {...props}
      data-shape={shape}
      className={cx(styles['box'], className)}
      style={{ ...style, ...(width ? { inlineSize: width } : {}), ...(height ? { blockSize: height } : {}) }}
    />
  );
}
