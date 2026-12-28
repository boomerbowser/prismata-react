'use client';

/* IconButton and CloseButton.
 *
 * An icon has no text, so the accessible name is the only name the control has.
 * `label` is required, which makes an unnamed icon button a compile error
 * instead of an audit finding.
 *
 * The icon itself is `aria-hidden`. A screen reader reading both the icon's own
 * title and the button's label says the thing twice.
 *
 * `CloseButton` is an IconButton with one extra requirement from the catalogue:
 * the name says what closes. A page with three dismissible things has three
 * buttons called "Close", and a screen reader user listing the controls learns
 * nothing. So `closes` is required and the name is built from it.
 *
 * Escape must do the same thing. That belongs to whatever owns the container
 * (`Dialog` gets it from React Aria). It is stated here because a close button
 * added to something that does not handle Escape only half dismisses it.
 */
import { forwardRef, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { useMotion } from '../../motion/useMotion.js';
import { cx } from '../../styles/cx.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { warnDeprecated } from '../../utils/deprecated.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import { Glyph } from '../../icons/Glyph.js';
import styles from './IconButton.module.scss';

export interface IconButtonProps extends Omit<AriaButtonProps, 'className' | 'children' | 'style'> {
  /** What the control does. Required: an icon has no other name. */
  label: string;
  /** The icon. Hidden from assistive technology. The label is the name. */
  icon: ReactNode;
  /**
   * `neutral`, the default, is core's round control: the Resin shell with its
   * Haze pad. `quiet` is the same shell with no pad, as on `Button`. `bare` has
   * no coat at all, for a control on a plane that already has one (a toolbar, a
   * player's transport): Resin never contains Resin.
   */
  variant?:
    | 'neutral'
    | 'quiet'
    | 'bare'
    /** @deprecated Since 1.0.0-alpha.1: use `neutral`, the component model's name (R4-1). */
    | 'resin';
  /** A circle rather than a pill, for a `bare` control. The others are always round. */
  circle?: boolean;
  /** Toggle state. Present makes the control a toggle and announces it as one. */
  isSelected?: boolean;
  /** A state family to draw, as `data-prismata-state` (R4-2). */
  state?: PrismataStateFamily;
  /** Held while something it started is pending: `aria-busy`, with the loading ring in
   *  the glyph's place (R-50). Not disabled, so it can still be pressed. */
  isPending?: boolean;
  /** How it looks while what it opens is open: `dipped`, as every trigger is, or
   *  `selected`, the dip with the selected tint, as a player's settings are. */
  openState?: 'dipped' | 'selected';
  className?: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = 'neutral', circle = false, isSelected, state, isPending = false, openState = 'dipped', className, ...props },
  ref,
) {
  if (variant === 'resin') warnDeprecated('icon-button-variant:resin', 'the IconButton variant "resin" is deprecated since 1.0.0-alpha.1; use "neutral".');
  const [scope, play] = useMotion();
  /* A disclosure's icon plays `icon-turn` when what it discloses opens or
     closes. It follows the expanded state, which is authoritative, and never
     plays on the render that first shows it. The state is read from the
     rendered `aria-expanded`, because a menu or a disclosure hands it to its
     trigger through React Aria's context, which this component never sees as a
     prop. An icon button that discloses nothing has no `aria-expanded`, and its
     icon never turns. */
  const [turn, playTurn] = useMotion();
  useEffect(() => {
    const button = scope.current as HTMLElement | null;
    if (!button || typeof MutationObserver === 'undefined') return undefined;
    let was = button.getAttribute('aria-expanded');
    const watcher = new MutationObserver(() => {
      const is = button.getAttribute('aria-expanded');
      if (was !== null && is !== null && is !== was) void playTurn('icon-turn');
      was = is;
    });
    watcher.observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
    return () => { watcher.disconnect(); };
  }, [scope, playTurn]);

  /* The same trigger watch as `Button`'s: dipped while its overlay is open. A page's
     own `state` is left to say what it says, and a bare control has no material to dip. */
  useEffect(() => {
    const button = scope.current as HTMLElement | null;
    if (!button || state || variant === 'bare') return undefined;
    const sync = (): void => {
      if (button.getAttribute('aria-expanded') === 'true') button.setAttribute('data-prismata-state', openState);
      else if (button.getAttribute('data-prismata-state') === openState) button.removeAttribute('data-prismata-state');
    };
    sync();
    const watcher = new MutationObserver(sync);
    watcher.observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
    return () => { watcher.disconnect(); };
  }, [scope, state, variant, openState]);

  /* React Aria passes on only the attributes it knows, and its own `isPending` would
     disable the control, so the held state is written on the element, as `Button` does. */
  useLayoutEffect(() => {
    const button = scope.current as HTMLElement | null;
    if (isPending) button?.setAttribute('aria-busy', 'true');
    else button?.removeAttribute('aria-busy');
  }, [scope, isPending]);

  const glyph = <span ref={turn as never} aria-hidden="true" className={styles['icon']}>{icon}</span>;

  return (
    <AriaButton
      {...props}
      ref={mergeRefs(scope as never, ref)}
      aria-label={label}
      {...(isSelected === undefined ? {} : { 'aria-pressed': isSelected })}
      onPressStart={() => play('press')}
      {...prismataStateProps(state)}
      /* Core paints the coat and the round (`.pr-button.icon-only`); `bare` takes
         it off and keeps the target, the focus ring and hover's fill. */
      className={variant === 'bare'
        ? cx('pr-bare', styles['bare'], circle ? styles['circle'] : undefined, className)
        : cx('pr-button', 'icon-only', variant === 'quiet' && 'quiet', styles['round'], className)}
    >
      {isPending && variant !== 'bare' ? <span className="pr-loading-ring" aria-hidden="true" /> : null}
      {variant === 'bare' ? glyph : <span className="pr-button-face">{glyph}</span>}
    </AriaButton>
  );
});

export interface CloseButtonProps extends Omit<IconButtonProps, 'label' | 'icon'> {
  /**
   * What this dismisses, such as "the filters panel" or "this notification".
   * The name
   * becomes "Close <closes>", because a page with three things called "Close"
   * tells a screen reader user nothing about any of them.
   */
  closes: string;
  icon?: ReactNode;
}

export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(function CloseButton(
  { closes, icon = <Glyph name="close" size={20} />, variant = 'quiet', className, ...props },
  ref,
) {
  return (
    <IconButton
      {...props}
      ref={ref}
      variant={variant}
      label={`Close ${closes}`}
      icon={icon}
      /* 04 Close button: the quiet shell at 44, where a button is 48. */
      className={cx(variant === 'bare' ? undefined : styles['close'], className)}
    />
  );
});
