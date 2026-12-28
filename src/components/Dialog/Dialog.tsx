'use client';

/* Dialog.
 *
 * React Aria's Modal and Dialog own focus containment, the return of focus on
 * close, Escape handling, scroll locking and `aria-modal`. Prismata owns the
 * materials and the movement.
 *
 * The surface is Prismata 4.0's dialog (R-9, R-26): a Resin frame, `.pr-dialog`,
 * holding the reading surface, `.pr-dialog-reading` (Haze, radius 18), with the
 * actions on the Resin 16pt below it. The overlay beneath separates it from the
 * page: Glimmer by default, or the one the provider or `overlay` names (R-20).
 *
 * The body scrolls and the surface does not, so a dialog that overflows on a
 * phone still works. A surface that both carries a material and scrolls cannot
 * take the edge fade, because the mask dissolves the element's own fill and
 * border along with its content. The title stays out of the scroller so it
 * remains visible.
 *
 * `AnimatePresence` is there for the exit motion. Without it a closing dialog
 * unmounts immediately and its dismissal never plays. `AnimatePresence` keeps the
 * subtree mounted until the exit settles.
 */
import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Modal,
  ModalOverlay,
  Dialog as AriaDialog,
  Heading,
  type ModalOverlayProps,
  type DialogProps as AriaDialogProps,
} from 'react-aria-components';
import { usePresetMotion } from '../../motion/usePresetMotion.js';
import { ScrollArea } from '../ScrollArea/ScrollArea.js';
import { cx } from '../../styles/cx.js';
import { SurfaceProvider } from '../../overlays/surface.js';
import styles from './Dialog.module.scss';
import { OverlayWash, washHolder } from '../../overlays/OverlayWash.js';
import type { PrismataOverlay } from '../../theme/types.js';

export interface DialogProps extends Omit<ModalOverlayProps,
  'className' | 'children' | 'style' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'> {
  /** The dialog's accessible name, rendered as its heading. */
  title: ReactNode;
  children?: ReactNode;
  /**
   * The dialog's buttons. Rendered in a footer below the body and outside its
   * scroll area, so they stay in view when the body scrolls and their shadows
   * are never cut off by the scroll area's edge.
   */
  actions?: ReactNode;
  className?: string;
  /**
   * Whether the scrim dismisses on click. Defaults to React Aria's behaviour.
   * A destructive or unsaved-work dialog should set this false so a stray click
   * cannot discard work.
   */
  isDismissable?: boolean;
  /**
   * `alertdialog` for a dialog that interrupts to ask something that cannot
   * wait, such as unsaved work or a destructive confirmation. A screen reader
   * then announces it as an alert as well as moving into it.
   */
  role?: 'dialog' | 'alertdialog';
  /**
   * The overlay beneath this dialog (R-20). Without it the dialog takes the
   * provider's, Glimmer by default.
   */
  overlay?: PrismataOverlay;
}

/* React's DOM `onAnimationStart` event and Motion's lifecycle callback of the
   same name collide, and under `exactOptionalPropertyTypes` the collision is a
   type error. The DOM events are dropped from the wrapped surface. An overlay has
   no use for CSS animation events, and a caller wants Motion's callback. */
type SurfaceProps = Omit<AriaDialogProps, 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'>;
const MotionDialog = motion.create(
  AriaDialog as React.ForwardRefExoticComponent<SurfaceProps & React.RefAttributes<HTMLElement>>,
);

export function Dialog({ title, children, actions, className, role = 'dialog', overlay, ...props }: DialogProps): React.JSX.Element {
  const titleId = useId();
  /* The catalogue gives a dialog three movements. `overlay` and `overlay-out` are
     the scrim's wash, the chromatic diffusion revealing from an edge and
     withdrawing toward the opposite one. `dismiss` is the surface's departure. A
     dialog is anchored to the page, so its dismissal fades and does not fall.
     The surface has no arrival of its own. It is defined by its paint, and the
     scrim's reveal brings it in. */
  const wash = usePresetMotion('overlay', 'overlay-out', { active: props.isOpen === true });
  const dismissal = usePresetMotion(null, 'dismiss', { anchored: true, active: props.isOpen === true });

  return (
    <AnimatePresence>
      {props.isOpen ? (
        <ModalOverlay
          {...props}
          isOpen
          className={cx(washHolder, styles['scrim'])}
        >
          {/* The wash is the surface's sibling, not its parent, so the
              surface's own backdrop filter reaches the page (R-37). */}
          <OverlayWash {...wash} overlay={overlay} />
          <Modal className={cx(styles['modal'])}>
            <MotionDialog
              role={role}
              aria-labelledby={titleId}
              className={cx(styles['dialog'], 'pr-dialog', className)}
              {...dismissal}
            >
              {/* The reading surface: Haze inside the Resin frame (R-9). The
                  title stays out of the scroller so it remains visible. */}
              <div className={cx('pr-dialog-reading', styles['reading'])}>
                <Heading slot="title" id={titleId} className={cx(styles['title'])}>
                  {title}
                </Heading>
                {/* A dialog is a reading surface, so its scrollbar is the Frost one.
                    It is on the body and not the surface, because the surface
                    carries the material. */}
                <ScrollArea variant="frost" className={cx('pr-dialog-body', styles['body'])} viewportClassName={cx(styles['bodyInner'])}>
                  {/* The reading surface is Haze, so anything opened from inside
                      it opens on top of Haze and recesses instead of floating.
                      The DOM cannot express this, because an overlay is
                      portalled to `body` and loses its nesting. */}
                  <SurfaceProvider surface="haze">{children}</SurfaceProvider>
                </ScrollArea>
              </div>
              {/* The actions sit on the Resin frame, 16pt below the reading
                  surface (core's spacing), never inside the scroller. */}
              {actions ? (
                <footer className={cx(styles['actions'])}>
                  <SurfaceProvider surface="resin">{actions}</SurfaceProvider>
                </footer>
              ) : null}
            </MotionDialog>
          </Modal>
        </ModalOverlay>
      ) : null}
    </AnimatePresence>
  );
}
