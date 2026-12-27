'use client';

/* Tour: a sequence of steps that points at parts of the interface.
 *
 * "Focus moves to each step; **the sequence is escapable** and its position is
 * announced." A tour is the one pattern in a library that takes the whole
 * interface away from someone who did not ask for it. So every step carries a
 * visible way out, Escape ends it from anywhere, and ending returns focus to
 * whatever had it when the tour began. Focus does not go to the last step's
 * target, which by then may not exist.
 *
 * "Its position is announced": each panel says "Step 2 of 5" in its accessible
 * name as well as in small text. Without that, a reader who cannot see the
 * progress dots cannot tell whether they are near the end.
 *
 * The highlight is a hole in the scrim instead of a ring around the target. A
 * ring drawn over the page has to sit above the scrim and below nothing, and it
 * has to get past every stacking context on the way. A scrim with the target cut
 * out of it is one element, and the cut-out makes the target look lit without
 * painting the target. It follows the target's own radius, so a pill is cut as a
 * pill.
 *
 * `aria-modal` has to hold for the keyboard as well as the pointer. The scrim
 * covers the page and so blocks the mouse, but it does nothing about Tab. A tour
 * that let Tab reach the control it is spotlighting would be telling assistive
 * technology something false. Focus is contained with `FocusTrap`, which is
 * React Aria's `FocusScope`, used for containment only. The other two focus jobs
 * are done here, each for a reason the scope cannot cover:
 *
 *   - Focus moves in onto the panel instead of its first button, because the
 *     panel's name carries the step and its position, while "Next" announces
 *     "Next".
 *   - Focus is given back after the scope has gone. Done inside `close()`, the
 *     containment pulls it straight back in on the same tick. `FocusScope`'s own
 *     `restoreFocus` records the active element after the panel has already
 *     taken focus, and so restores to the panel.
 *
 * The target's position is measured with `getBoundingClientRect` on mount, on
 * resize and on scroll. jsdom reports zero for all of it, so the positioning is
 * verified in a browser and the semantics are verified here.
 */
import {
  forwardRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type HTMLAttributes, type ReactNode, type RefObject,
} from 'react';
import { AnimatePresence, useIsPresent } from 'motion/react';
import { usePresenceMotion } from '../../motion/ListPresence.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { Portal } from '../Portal/Portal.js';
import { FocusTrap } from '../FocusTrap/FocusTrap.js';
import { Button } from '../Button/Button.js';
import { cx } from '../../styles/cx.js';
import { useWindowFloor } from '../../overlays/useWindowFloor.js';
import styles from './Tour.module.scss';

export interface TourStep {
  /** What this step points at. A step with no target is a centred panel, which
   *  suits "welcome" and "you are done". */
  target?: RefObject<HTMLElement | null>;
  title: ReactNode;
  children?: ReactNode;
}

export interface TourProps {
  steps: readonly TourStep[];
  /** Running. */
  isOpen: boolean;
  /** Which step. Controlled, so a product can branch or skip. */
  step?: number;
  onStepChange?: (step: number) => void;
  /**
   * Ended by finishing, by Escape, or by the way out on every panel. The reason
   * lets a product that records it tell a completed tour from a skipped one.
   */
  onClose?: (reason: 'finished' | 'dismissed') => void;
  /** How the position is said. Given the numbers, in the reader's language. */
  formatPosition?: (step: number, total: number) => string;
  backLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
  closeLabel?: string;
  /**
   * Where the tour is drawn. Defaults to the theme's overlay container. A
   * specimen or a region that confines its own overlays names its own.
   */
  container?: Element | (() => Element | null) | null;
}

interface Box { top: number; left: number; width: number; height: number; radius: number; room: number; besideTop: number; belowTop: number; belowLeft: number }

/* How much room the cut-out leaves around the target, so the highlight reads as
   a margin instead of a tight crop. Prismata's smallest spacing step. */
const HALO = 8;
/* Between the lit target and a panel under or over it. */
const UNDER = 12; // prismata-allow-literal: spacing.sm, read here because the panel is placed by arithmetic
/* The width a panel needs beside its target before it sits there. Narrower, it
   goes under the target instead, as the board's scene would otherwise clip it. */
const BESIDE_ROOM = 170;

export function Tour({
  steps, isOpen, step = 0, onStepChange, onClose,
  formatPosition = (at, total) => `Step ${at + 1} of ${total}`,
  backLabel = 'Back', nextLabel = 'Next', finishLabel = 'Done', closeLabel = 'End tour', container,
}: TourProps): ReactNode {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  /* The tour's own element, so a target is measured from where the tour starts: the viewport
     for a page, the container's corner when the tour is held inside a region. */
  const [tourEl, setTourEl] = useState<HTMLDivElement | null>(null);

  /* Whatever had focus when the tour opened. Written during render, on the
     first pass where it is open, because a ref callback focuses the panel
     during the same commit and anything later reads the panel back.
     Idempotent, and cleared when the tour closes. */
  const returnTo = useRef<HTMLElement | null>(null);
  if (isOpen && returnTo.current === null && typeof document !== 'undefined') {
    returnTo.current = document.activeElement as HTMLElement | null;
  }

  /* Focus is given back after the scope has unmounted, which this effect's
     position guarantees. By the time it runs on the closing render there is no
     containment left to pull focus in again. */
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!isOpen && wasOpen.current) {
      returnTo.current?.focus();
      returnTo.current = null;
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  const current = steps[step];
  const last = step >= steps.length - 1;

  /* The least the panel keeps from the window's edge, or the tour's own (S-14). */
  const floor = useWindowFloor();

  const measure = useCallback(() => {
    const node = current?.target?.current;
    if (!node) { setBox(null); return; }
    const rect = node.getBoundingClientRect();
    const origin = tourEl?.getBoundingClientRect();
    const ox = origin?.left ?? 0;
    const oy = origin?.top ?? 0;
    const span = origin?.width ?? window.innerWidth;
    const tall = origin?.height ?? window.innerHeight;
    /* Beside the target, top-aligned with it, pulled up where the panel would
       run past the tour's lower edge, and never past the upper one. */
    const own = panel.current?.offsetHeight ?? 0;
    const besideTop = Math.max(floor, Math.min(rect.top - oy - HALO, tall - own - floor));
    /* Under the target, over it where only that side has the room, and pulled in from
       the ends. */
    const under = rect.bottom - oy + HALO + UNDER;
    const over = rect.top - oy - HALO - UNDER - own;
    const belowTop = Math.max(floor, under + own > tall - floor && over >= floor ? over : Math.min(under, tall - own - floor));
    const belowLeft = Math.max(floor, Math.min(rect.left - ox - HALO, span - (panel.current?.offsetWidth ?? 0) - floor));
    setBox({
      besideTop,
      belowTop,
      belowLeft,
      top: rect.top - oy - HALO,
      left: rect.left - ox - HALO,
      room: span - (rect.right - ox + HALO),
      width: rect.width + HALO * 2,
      height: rect.height + HALO * 2,
      /* The target's own radius, so a pill is cut as a pill. Prismata's action
         radius is `999px`, meaning "as round as it can be", so it is clamped to
         half the shorter side, which is what the browser draws. */
      radius: Math.min(
        Number.parseFloat(getComputedStyle(node).borderRadius) || 0,
        (rect.width + HALO * 2) / 2,
        (rect.height + HALO * 2) / 2,
      ),
    });
  }, [current, tourEl, floor]);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    measure();
    /* Once more after the first frame, when fonts and the page around a held
       tour have settled. */
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isOpen, measure]);

  const close = useCallback((reason: 'finished' | 'dismissed' = 'dismissed') => { onClose?.(reason); }, [onClose]);

  /* Focus lands on the panel itself instead of its first button. The panel is
     what the reader has just been moved to, and its name carries the step, the
     position and the text. Landing on "Next" announces "Next".

     A callback ref handles the arrival and an effect handles the moves between
     steps. An effect alone is not enough. `Portal` resolves its container in an
     effect of its own and renders nothing on the first client pass, so an
     effect here runs while `panel.current` is still null. The tour would open
     with focus outside it, where Escape does nothing. */
  const attach = useCallback((node: HTMLDivElement | null) => {
    panel.current = node;
    /* Never scrolls: the panel is placed against the tour's own box, and focus
       scrolling a held tour's region would move everything it measured. */
    node?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (isOpen) panel.current?.focus({ preventScroll: true });
  }, [isOpen, step]);

  /* `AnimatePresence` holds the tour while its panel plays `popover-out`. The
     panel plays `popover-in` as the tour opens. */
  return (
    <AnimatePresence>
      {isOpen && current ? (
        <Portal key="tour" {...(container === undefined ? {} : { container })}>
          <div
            ref={setTourEl}
            className={styles['tour']}
            data-contained={container ? '' : undefined}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.stopPropagation();
              close('dismissed');
            }}
          >
            {/* One element, with the target cut out of it. `evenodd` makes the
                hole: the viewport rectangle and the target's rounded one wind the
                same way, so the overlap falls outside the fill.

                It uses `path()`, because `xywh() exclude` is not CSS: `clip-path`
                takes a single shape and has no combinator. An invalid declaration
                is dropped and the scrim has no hole. A real browser's
                `getComputedStyle` then reports `clip-path: none`, while unit
                tests still pass because jsdom measures nothing and has no box to
                cut. */}
            <div
              className={cx('pr-overlay', styles['scrim'])}
              /* A stable hook for the gate that checks the hole. The gate must not
                 find the scrim by DOM position, because `FocusTrap` sits between
                 the scrim and the dialog, so the scrim is not the dialog's
                 previous sibling. */
              data-pr-tour="scrim"
              data-cut={box ? '' : undefined}
              style={box ? { '--pr-tour-cut': spotlight(box), '--pr-tour-hole': hole(box) } as React.CSSProperties : undefined}
            />
            <PresentFocusTrap>
            <TourPanel
              ref={attach}
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              aria-labelledby={`${id}-title`}
              aria-describedby={`${id}-body`}
              className={cx('pr-frost pane flat', styles['panel'])}
              data-anchored={box ? (box.room >= BESIDE_ROOM ? 'beside' : 'below') : undefined}
              style={box ? {
                '--panel-top': `${box.belowTop}px`,
                '--panel-left': `${box.belowLeft}px`,
                '--panel-beside-top': `${box.besideTop}px`,
                '--panel-beside-left': `${box.left + box.width}px`,
              } as React.CSSProperties : undefined}
            >
              <p className={styles['position']} id={`${id}-position`}>
                {formatPosition(step, steps.length)}
              </p>
              <p className={styles['title']} id={`${id}-title`}>
                {/* The position is part of the name as well as small text beside
                    it. A reader who cannot see the progress has no other way to
                    know whether they are near the end. */}
                <span className={styles['said']}>{`${formatPosition(step, steps.length)}. `}</span>
                {current.title}
              </p>
              {current.children ? (
                <div className={styles['body']} id={`${id}-body`}>{current.children}</div>
              ) : <span id={`${id}-body`} hidden />}
              <div className={styles['actions']}>
                {/* The way out, on every step, because a tour takes the whole
                    interface away from someone who did not ask for it. */}
                <Button variant="quiet" onPress={() => { close('dismissed'); }}>{closeLabel}</Button>
                <span className={styles['spacer']} />
                {step > 0 ? (
                  <Button variant="quiet" onPress={() => onStepChange?.(step - 1)}>{backLabel}</Button>
      ) : null}
                <Button variant="primary" onPress={() => (last ? close('finished') : onStepChange?.(step + 1))}>
                  {last ? finishLabel : nextLabel}
                </Button>
              </div>
            </TourPanel>
            </PresentFocusTrap>
          </div>
        </Portal>
      ) : null}
    </AnimatePresence>
  );
}

/* The panel arrives with `popover-in` as the tour opens and leaves with
   `popover-out` as it closes, the catalogue's recipes for it. Motion's presence
   holds the tour until the exit has played. */
const TourPanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { 'data-anchored'?: string | undefined }>(
  function TourPanel(props, ref) {
    const scope = usePresenceMotion('popover-in', 'popover-out');
    const merged = useMemo(() => mergeRefs(ref, scope as never), [ref, scope]);
    return <div ref={merged} {...props} />;
  },
);

/* The viewport, with a rounded rectangle taken out of it.
 *
 * Written as one `path()` with the even-odd rule instead of a mask or a giant
 * `box-shadow`. The overlay is a filter, so whatever draws the scrim has to be a
 * single element that can carry `backdrop-filter`. A spotlight made of four
 * rectangles or of a 9999px shadow cannot.
 *
 * Both subpaths run clockwise. Under `evenodd` a point inside both is crossed
 * twice and therefore outside the fill, which is the hole.
 */
function spotlight({ top, left, width, height, radius }: Box): string {
  const r = Math.max(0, radius);
  const right = left + width;
  const bottom = top + height;
  const hole = r === 0
    ? `M${left},${top}H${right}V${bottom}H${left}Z`
    : `M${left + r},${top}`
      + `H${right - r}A${r},${r} 0 0 1 ${right},${top + r}`
      + `V${bottom - r}A${r},${r} 0 0 1 ${right - r},${bottom}`
      + `H${left + r}A${r},${r} 0 0 1 ${left},${bottom - r}`
      + `V${top + r}A${r},${r} 0 0 1 ${left + r},${top}Z`;
  return `path(evenodd, "M0,0H100000V100000H0Z ${hole}")`;
}

/* The same hole as a mask, a rounded rectangle at the target. Chromium cuts a layer's
   paint with `clip-path` and leaves its backdrop filter whole, so the target stayed
   blurred. A mask cuts both. */
function hole({ top, left, width, height, radius }: Box): string {
  const shape = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><rect width='${width}' height='${height}' rx='${Math.max(0, radius)}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(shape)}") ${left}px ${top}px / ${width}px ${height}px no-repeat`;
}

/* The trap, for as long as the tour is present. `AnimatePresence` renders a
   leaving tour with the props it last had, so a trap told `isActive` would keep
   holding focus through the exit and pull it back from the element the tour
   has just returned it to. Motion's own presence says when it is leaving. */
function PresentFocusTrap({ children }: { children: ReactNode }): React.JSX.Element {
  const isPresent = useIsPresent();
  return <FocusTrap isActive={isPresent} autoFocus={false} restoreFocus={false}>{children}</FocusTrap>;
}
