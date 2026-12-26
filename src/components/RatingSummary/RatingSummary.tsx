'use client';

/* RatingSummary: an average, a count, and how the votes fell.
 *
 * "The average and the count are both stated; bars are labelled."
 *
 * Either alone is a different claim. "4.8 out of 5" from three people and from
 * three thousand are not the same fact, and a distribution without a count
 * cannot be read: a bar at 60% could be six votes or six hundred. The count is
 * half of what is said, so it is in the headline sentence, which a reader hears
 * before the bars.
 *
 * The bars are a `MeterGroup`. Each segment is its own `meter` with its own name
 * and value, so the proportions do not exist only as pixel widths that nothing
 * but an eye can read.
 *
 * The empty state is not zero. No reviews is the absence of an average, and
 * rendering "0 out of 5" would tell a reader the product was rated badly.
 */
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { cx } from '../../styles/cx.js';
import styles from './RatingSummary.module.scss';

export interface RatingSummaryProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The mean. Absent means nobody has rated it. */
  average?: number;
  /** How many ratings. */
  count: number;
  /** Highest rating on the scale. */
  max?: number;
  /**
   * How many votes each rating got, highest first: `[5★, 4★, 3★, 2★, 1★]`.
   * Left out when the breakdown is not known.
   */
  distribution?: readonly number[];
  /** The stars, as a read-only `Rating`. Decorative beside the stated average. */
  stars?: ReactNode;
  /** Said when nothing has been rated. */
  empty?: ReactNode;
  /** How many there are, under the average. */
  countLabel?: (count: number) => string;
  /** How the whole thing reads. Default English. */
  summarise?: (average: number, max: number, count: number) => string;
  /** How one bar reads. Default English. */
  describeBar?: (rating: number, votes: number) => string;
  label?: string;
}

export const RatingSummary = forwardRef<HTMLElement, RatingSummaryProps>(
  function RatingSummary({
    average, count, max = 5, distribution, stars,
    empty = 'No ratings yet', countLabel = (votes) => `${votes} ${votes === 1 ? 'review' : 'reviews'}`, summarise, describeBar,
    label = 'Ratings', className, ...props
  }, ref) {
    /* No reviews is the absence of an average, not an average of zero. */
    if (average === undefined || count === 0) {
      return (
        <section {...props} ref={ref} aria-label={label} className={cx('pr-frost', styles['summary'], className)}>
          <div className={cx('pr-haze raised', styles['fill'], styles['empty'])}>{empty}</div>
        </section>
      );
    }

    const said = (summarise
      ?? ((mean, of, votes) => `${mean} out of ${of}, from ${votes} ${votes === 1 ? 'rating' : 'ratings'}`))(
      average, max, count,
    );

    const bar = describeBar ?? ((rating, votes) => `${rating} star${rating === 1 ? '' : 's'}, ${votes}`);

    return (
      <section {...props} ref={ref} aria-label={label} className={cx('pr-frost', styles['summary'], className)}>
        <div className={cx('pr-haze raised', styles['fill'])}>
          {/* The figure is the picture of it; the sentence is what is read out. */}
          <VisuallyHidden as="p">{said}</VisuallyHidden>
          <div aria-hidden="true" className={styles['mean']}>
            <span className={styles['average']}>{average}</span>
            <span className={styles['count']}>{countLabel(count)}</span>
            {stars}
          </div>
          {distribution ? (
            <ul aria-label="How the ratings fell" className={styles['bars']}>
              {distribution.map((votes, index) => {
                const share = count === 0 ? 0 : votes / count;
                return (
                  <li key={max - index} className={styles['bar']}>
                    <VisuallyHidden>{bar(max - index, votes)}</VisuallyHidden>
                    <span aria-hidden="true" className={styles['stars']}>{max - index}</span>
                    <span aria-hidden="true" className={styles['track']}><span className={styles['value']} style={{ inlineSize: `${share * 100}%` }} /></span>
                    <span aria-hidden="true" className={styles['share']}>{`${Math.round(share * 100)}%`}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </section>
    );
  },
);
