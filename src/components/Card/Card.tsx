'use client';

/* Card.
 *
 * A card that is read is Frost with a raised Haze reading fill inside it, as the
 * baseline draws it. It has no press behaviour.
 *
 * A card that does something is a Resin frame around a Haze fill, and the fill is
 * the control: a link with `href`, a button with `onPress`, a toggle with
 * `isSelected`. A pressable `div` would be none of those to a keyboard or a screen
 * reader. Everything in it is part of the control's name, so it holds no control
 * of its own.
 *
 * Neither has motion of its own. Prismata's catalogue gives a card only the
 * arrival and departure of the list it is in.
 *
 * It renders a `section` when given an accessible name and a `div` otherwise,
 * because a landmark without a name is noise in a screen reader's landmark list.
 */
import { forwardRef, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { Button, Link, ToggleButton } from 'react-aria-components';
import { useFramePlace } from '../../surfaces/framePlace.js';
import { cx } from '../../styles/cx.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { useListItemMotion } from '../../motion/ListPresence.js';
import styles from './Card.module.scss';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  /** Renders the card as a named region. Without a name it stays a plain div.
   *
   * Typed `| undefined` as well as optional. Under `exactOptionalPropertyTypes`,
   * a narrower re-declaration of a prop that `HTMLAttributes` already types as
   * `string | undefined` makes the whole interface unassignable from one, which
   * breaks a wrapper like `StatCard` that spreads its own props through. */
  'aria-label'?: string | undefined;
  'aria-labelledby'?: string | undefined;
  /** Where the card leads. It becomes a link. */
  href?: string;
  /** What a press does. It becomes a button, or a toggle when `isSelected` is given. */
  onPress?: () => void;
  /** Whether the card is chosen. It becomes a toggle. */
  isSelected?: boolean;
  /** Dims a card that acts, and stops it acting. */
  isDisabled?: boolean;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { children, className, href, onPress, isSelected, isDisabled = false, ...props },
  ref,
) {
  const named = Boolean(props['aria-label'] ?? props['aria-labelledby']);
  const Element = named ? 'section' : 'div';
  /* On a frame already it brings only its fill, and on a fill only its words. */
  const { isFramed, fill: placed } = useFramePlace('pr-haze raised');
  const classes = isFramed ? cx(styles['card'], 'pr-frost reading', className)
    : cx(placed, placed === undefined ? undefined : styles['placed'], className);

  /* In a product's `ListPresence`, this arrives with `list-in` when it is
     added and leaves with `list-out` when it is removed. Anywhere else it
     does not move. */
  const scope = useListItemMotion();
  const merged = useMemo(() => mergeRefs(ref, scope as never), [ref, scope]);
  if (href !== undefined || onPress !== undefined || isSelected !== undefined) {
    const { 'aria-label': label, 'aria-labelledby': labelledBy, ...rest } = props;
    const control = {
      isDisabled,
      className: cx('pr-bare', styles['control']),
      ...(label === undefined ? {} : { 'aria-label': label }),
      ...(labelledBy === undefined ? {} : { 'aria-labelledby': labelledBy }),
      ...(onPress === undefined ? {} : { onPress }),
    };
    /* The Haze is an element of its own: core gives a bare control no layer to paint it on. */
    const fill = <span className={cx('pr-haze', styles['fill'])}>{children}</span>;
    return (
      <div {...rest} ref={merged as never} className={cx('pr-resin panel', styles['frame'], className)}>
        {href !== undefined ? <Link {...control} href={href}>{fill}</Link>
          : isSelected !== undefined ? <ToggleButton {...control} isSelected={isSelected}>{fill}</ToggleButton>
            : <Button {...control}>{fill}</Button>}
      </div>
    );
  }

  return (
    <Element {...props} ref={merged as never} className={classes}>
      {children}
    </Element>
  );
});
