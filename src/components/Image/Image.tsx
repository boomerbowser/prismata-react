'use client';

/* Image. Media with a reserved ratio, a placeholder and a failure fallback.
 *
 * The ratio is reserved before anything loads, which is why this component
 * exists in place of an `img` tag. An image that arrives and pushes the
 * paragraph below it down the page is the most common layout shift on the web.
 * Here the box is sized from `ratio`, the picture fills it, and nothing moves
 * when the bytes arrive.
 *
 * `alt` is required and may be empty, and empty differs from absent.
 * "Meaningful images carry alt text; decorative images carry empty alt". An
 * image with no `alt` attribute at all is announced by its filename, which is
 * neither. Making the prop required forces the author to say which one this
 * is.
 *
 * `media-in` plays on arrival, because the picture appearing is the thing that
 * happened. It does not play on the placeholder, which is at rest.
 */
import { forwardRef, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { useMotion } from '../../motion/useMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { StatusGlyph } from '../../feedback/StatusGlyph.js';
import { cx } from '../../styles/cx.js';
import styles from './Image.module.scss';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'children'> {
  src: string;
  /** What the image says. Empty for a decorative one. Empty, not absent. */
  alt: string;
  /** Width over height, reserved before the picture arrives. */
  ratio?: number;
  /** Shown instead of the picture when it will not load. */
  fallback?: ReactNode;
  /** Stand the picture in its Frost frame, as the board draws it. Turn it off for one that already sits in a frame, or runs to the edge. */
  framed?: boolean;
  /** Clip the media to the content radius. */
  rounded?: boolean;
  /** `lazy` by default, so a picture off screen is not fetched until it is
   *  near. Pass `eager` for the picture a page opens with. */
  loading?: 'lazy' | 'eager';
}

type MediaState = 'loading' | 'loaded' | 'error';

export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  { src, alt, ratio, fallback, rounded = true, framed = true, className, ...props },
  ref,
) {
  const [state, setState] = useState<MediaState>('loading');
  const [scope, play] = useMotion({ once: true });

  /* A new source starts again, or a reused row shows the previous picture's
     state over the next picture. */
  const picture = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    /* One that arrived before React attached its handlers never reports it, and the
       ring would turn for ever. */
    const drawn = picture.current;
    setState(drawn?.complete && drawn.naturalWidth > 0 ? 'loaded' : 'loading');
  }, [src]);

  const box = (
    <span
      ref={mergeRefs<HTMLSpanElement>(scope as never)}
      data-state={state}
      {...(state === 'loading' ? { 'aria-busy': true } : {})}
      className={cx(framed ? 'pr-haze raised' : 'pr-haze flat sunken', styles['image'], framed ? styles['inside'] : rounded ? styles['rounded'] : undefined, framed ? undefined : className)}
      style={ratio === undefined ? undefined : { aspectRatio: String(ratio) }}
    >
      {state === 'error' ? (
        <span className={styles['fallback']}>
          <span aria-hidden="true" className={styles['well']}><StatusGlyph status="danger" size={20} /></span>
          {fallback}
        </span>
      ) : (
        <img
          /* A picture below the fold waits until it is near the viewport, and
             none of them blocks the main thread to decode. The box is already
             reserved by `ratio`, so nothing moves when one arrives. Both are
             defaults: a picture that is the first thing on a page passes
             `loading="eager"`. */
          loading="lazy"
          decoding="async"
          {...props}
          ref={mergeRefs(ref, picture)}
          src={src}
          alt={alt}
          className={styles['media']}
          onLoad={() => { setState('loaded'); void play('media-in'); }}
          onError={() => { setState('error'); }}
        />
      )}
      {state === 'loading' ? <span aria-hidden="true" className={cx('pr-loading-ring', styles['ring'])} /> : null}
    </span>
  );
  return framed ? <span data-state={state} className={cx('pr-frost', styles['frame'], className)}>{box}</span> : box;
});
