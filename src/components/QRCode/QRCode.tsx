'use client';

/* QRCode.
 *
 * `qrcode.react` (ISC) renders the code; Prismata owns the quiet zone, the
 * contrast floor and the status surfaces.
 *
 * The code's two colours are fixed black-on-white and do not follow the palette.
 * Every other surface in Prismata takes its colour from the theme. A scanner reads
 * luminance, and a tinted code scans in good light and fails in bad. The code sits
 * on a raised Haze fill in a Frost frame, so the component still belongs to the
 * surface it sits on (build.js qrCell).
 *
 * The text alternative is required. A code is an image of a string, and without
 * the string a screen reader user, or anyone whose camera will not focus, has no
 * route to what it encodes. The encoded value is always available as text.
 */
import { QRCodeSVG } from 'qrcode.react';
import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { SkeletonBox } from '../Skeleton/Skeleton.js';
import { cx } from '../../styles/cx.js';
import styles from './QRCode.module.scss';

/* The one place in this library where a colour is not a token. Prismata's
   catalogue carries the rule, "contrast fixed regardless of palette". These are
   constants so that a theme cannot change them. */
const CODE_DARK = '#000000';  // prismata-allow-literal: scannability, never themed
const CODE_LIGHT = '#ffffff';  // prismata-allow-literal: scannability, never themed

export interface QRCodeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the code encodes. Also the text alternative, unless `alt` overrides it. */
  value: string;
  /** Side length in px. */
  size?: number;
  /**
   * Error correction. Higher survives more damage and holds less data; `M` is the
   * usual choice and `H` is what a code with a logo over it needs.
   */
  level?: 'L' | 'M' | 'Q' | 'H';
  /** A caption below the code. The encoded value is announced regardless. */
  caption?: ReactNode;
  /** Dim the code and say so. A code that has expired must not look scannable. */
  isExpired?: boolean;
  /** The code is being made: a skeleton holds its place at the size it will be. */
  isLoading?: boolean;
  /** Overrides the announced text, for a value that is not human-readable. */
  alt?: string;
}

export function QRCode({
  value, size = 160, level = 'M', caption, isExpired = false, isLoading = false, alt, className, ...props
}: QRCodeProps): React.JSX.Element {
  const labelId = useId();

  return (
    <div className={cx(styles['qrCode'], isExpired ? styles['expired'] : undefined, className)} {...props}>
      <div className={cx('pr-frost', styles['frame'])}>
        <div className={cx('pr-haze raised', styles['fill'])}>
          <div
            role="img"
            aria-labelledby={labelId}
            {...(isLoading ? { 'aria-busy': true } : {})}
            className={isLoading ? cx('pr-skeleton', styles['making']) : styles['zone']}
            style={isLoading ? { inlineSize: size, blockSize: size } : undefined}
          >
            {isLoading ? (
              <SkeletonBox className={cx('pr-skeleton-item', styles['bone'])} />
            ) : (
              <QRCodeSVG
                value={value}
                size={size}
                level={level}
                fgColor={CODE_DARK}
                bgColor={CODE_LIGHT}
                /* The quiet zone is the component's own. The library's margin would
                   draw a second one inside it. */
                marginSize={0}
                style={{ inlineSize: size, blockSize: size }}
                /* The name lives on the wrapper, which has the img role. Visible to
                   assistive technology, the inner svg is a second, unnamed image of the
                   same thing, and axe reports it. */
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
      {/* Always rendered as text: the encoded value is the alternative to the
          image of it. */}
      <span id={labelId} className={cx(styles['caption'])}>
        {alt ?? (isLoading ? 'Loading the code' : isExpired ? `Expired code for ${value}` : value)}
      </span>
      {caption ? <span className={cx(styles['caption'])}>{caption}</span> : null}
    </div>
  );
}
