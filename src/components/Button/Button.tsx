'use client';

/* Button.
 *
 * React Aria supplies the behaviour: press handling across pointer, keyboard and
 * touch, the `data-*` state attributes, and the disabled and focus semantics.
 * Prismata supplies the appearance and the motion. This file joins the two and
 * owns nothing else.
 *
 * Motion is bound to state, not to a click handler. `onPressStart` fires when a
 * press begins by any input method, including Space and Enter, so a keyboard
 * user gets the same feedback a pointer user gets. Binding to `onClick` would
 * exclude them.
 */
import { forwardRef, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { useMotion } from '../../motion/useMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { cx } from '../../styles/cx.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import { warnDeprecated } from '../../utils/deprecated.js';
import styles from './Button.module.scss';

/**
 * A variant sets the fill, never the geometry. A button is a pill in every
 * variant.
 *
 * `secondary` is the palette's second action pair, the companion given tested
 * tones (`colors.md`, "The secondary colour"). It follows `.pr-button.secondary`,
 * which Prismata 3.1 restored after Meridian's ruling of 28 November 2026, once
 * every palette carried the pair. It marks an action of the same kind as the
 * primary and lower rank; a view still has one `primary`. Withdrawn on 22
 * September 2026, its meaning then was the neutral control, which is `neutral`.
 *
 * `danger` follows `.pr-button.danger`, which Prismata 2.1.0 restored as an
 * independent boundary instead of a fill. A destructive action keeps the
 * neutral reading pad and takes the danger ink on its perimeter, because a
 * solid danger fill makes the label's contrast depend on a status colour that
 * the palettes may not redefine. When Prismata and a library diverge, the
 * library adopts.
 */
export type ButtonVariant =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'quiet'
  | 'danger'
  /** @deprecated Since 1.0.0-alpha.1: use `neutral`, the component model's name (R4-1). */
  | 'resin';

/**
 * Shape.
 *
 * `pill` is the rule: action controls are pills, independent of the content
 * radius. `card` is Prismata's one documented exception, for a button that reads
 * as a surface instead of an action.
 */
export type ButtonShape = 'pill' | 'card';

export type { PrismataStateFamily };

export interface ButtonProps extends Omit<AriaButtonProps, 'className' | 'style' | 'children'> {
  children?: ReactNode;
  variant?: ButtonVariant;
  shape?: ButtonShape;
  /**
   * Makes this a toggle: `aria-pressed`, and the appearance Prismata already
   * specifies for a pressed action (the reading pad in `--pr-primary` with its
   * feather off, `--pr-on-primary` ink, and the label at weight 800).
   *
   * Absent, not `false`, when it is not given. A button that is not a toggle
   * must not report a pressed state at all: `aria-pressed="false"` on an
   * ordinary action tells a reader there is a state to watch.
   *
   * `IconButton` has had this since the actions slice, and Prismata's own
   * stylesheet styles `button[aria-pressed=true]`, so both shapes of the
   * control support it.
   */
  isSelected?: boolean;
  /** Held while work it started is pending (R-6): `aria-busy`, and the loading ring
   *  opens before the label. Not disabled: a held button never reads as disabled.
   *  Pass `false` (not nothing) to a button that can load, so its slot can open and
   *  close on its own tracks. */
  isPending?: boolean;
  /** A button with a glyph and no label: a loading ring takes the glyph's place,
   *  centred, with no gap (R-50). Give it an `aria-label`. */
  iconOnly?: boolean;
  /** A state family to draw, as `data-prismata-state` (P-40 A). */
  state?: PrismataStateFamily;
  /** What a transient outcome means (R-30): the pad and the label take that
   *  status's pair, as a copy button does when it has copied. */
  signal?: 'success' | 'attention' | 'danger' | 'info';
  className?: string;
  style?: React.CSSProperties;
}

/* Prismata's own variant class names, as literals instead of module classes.
 *
 * `.pr-button.primary`, `.pr-button.secondary`, `.pr-button.quiet::before` and
 * `.pr-button.danger` are core's rules, and a hashed module class cannot satisfy them. Emitting the
 * plain names lets Prismata paint the variants, so this library does not
 * describe them again. */
const VARIANT_CLASS: Record<ButtonVariant, string | undefined> = {
  /* The reading pad in the action colour, with the palette's tested ink pair. */
  primary: 'primary',
  /* The reading pad in the secondary colour, with its tested ink pair. */
  secondary: 'secondary',
  /* No pad at all: the label sits directly on the Resin shell. */
  quiet: 'quiet',
  /* An independent boundary instead of a fill, so the label's contrast never
     depends on a status colour. */
  danger: 'danger',
  /* The neutral control: the Resin shell and Haze pad Prismata already applies
     to every `<button>`, so this variant adds no class. */
  neutral: undefined,
  /* The neutral control's 3.x name, kept as an alias (R4-1). */
  resin: undefined,
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = 'neutral', shape = 'pill', isSelected, isPending, iconOnly, state, signal, className, style, ...props },
  forwardedRef,
) {
  /* `once` coalesces a repeat of the same recipe while it is still running, so a
     held key repeating does not restart the press animation on every repeat.
     The scope is Motion's, and it cancels anything in flight on unmount. */
  if (variant === 'resin') warnDeprecated('button-variant:resin', 'the Button variant "resin" is deprecated since 1.0.0-alpha.1; use "neutral".');
  const [scope, play] = useMotion({ once: true });
  /* Held (R-6) is aria-busy on the element. React Aria passes only the attributes
     it knows, and its own isPending marks the button aria-disabled, which Prismata's
     held recipe deliberately leaves alone (a held button never reads as disabled),
     so the attribute is set here. */
  const own = useRef<HTMLButtonElement | null>(null);
  /* The ring's slot opens and closes on core's own transition, which needs the
     button to have stood once with the slot closed. A button first told it can load
     as it starts to (`undefined` to `true`) is given its ring closed and then opened,
     and one that stops being told keeps the ring, so the slot can close on it. */
  const hadRing = useRef(false);
  const mounted = useRef(false);
  const hasRing = isPending !== undefined || hadRing.current;
  useLayoutEffect(() => {
    const node = own.current;
    if (!node) return;
    if (hasRing && !hadRing.current && mounted.current) void node.offsetWidth;
    hadRing.current = hasRing;
    mounted.current = true;
    if (isPending) node.setAttribute('aria-busy', 'true');
    else node.removeAttribute('aria-busy');
  }, [isPending, hasRing]);

  /* A control that opens something (a menu, a popover, a select's list) is
     dipped while its overlay is open, as the board draws every trigger. React
     Aria's trigger sets `aria-expanded` on the element and passes this
     component no prop to read, so it is watched on the element. A page's own
     `state` or `signal` is left to say what it says. */
  useEffect(() => {
    const node = own.current;
    if (!node || state || signal) return undefined;
    const sync = (): void => {
      if (node.getAttribute('aria-expanded') === 'true') node.setAttribute('data-prismata-state', 'dipped');
      else if (node.getAttribute('data-prismata-state') === 'dipped') node.removeAttribute('data-prismata-state');
    };
    sync();
    const watch = new MutationObserver(sync);
    watch.observe(node, { attributes: true, attributeFilter: ['aria-expanded'] });
    return () => { watch.disconnect(); };
  }, [state, signal]);

  /* `pr-button` makes Prismata the painter: core keys the Resin material on the
     `button` element and the geometry on this class, so wearing the class is all
     this library does to look like Prismata. */
  const classes = cx(
    styles['button'],
    'pr-button',
    VARIANT_CLASS[variant],
    shape === 'card' && styles['card'],
    iconOnly && 'icon-only',
    className,
  );

  /* `style` is spread only when defined: under `exactOptionalPropertyTypes` an
     explicit `undefined` is not the same as an absent property, and React Aria's
     `style` accepts a render function rather than plain undefined. */
  return (
    <AriaButton
      {...props}
      ref={mergeRefs<HTMLButtonElement>(scope as never, own, forwardedRef)}
      {...(isSelected === undefined ? {} : { 'aria-pressed': isSelected })}
      {...prismataStateProps(state)}
      {...(signal ? { 'data-prismata-state': 'signal', 'data-prismata-signal': signal } : {})}
      className={classes}
      {...(style ? { style } : {})}
      onPressStart={(event) => {
        play('press');
        props.onPressStart?.(event);
      }}
      onHoverStart={(event) => {
        play('hover');
        props.onHoverStart?.(event);
      }}
    >
      {/* The ring sits first, in the slot core's stylesheet opens before the label;
          the label sits in the face, the bulge hover shows (P-39 A). */}
      {hasRing && <span className="pr-loading-ring" aria-hidden="true" />}
      <span className="pr-button-face">{children}</span>
    </AriaButton>
  );
});
