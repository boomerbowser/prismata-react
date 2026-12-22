'use client';

/* FloatingWindow is a draggable, resizable panel that stays in the viewport.
 *
 * The keyboard model is built here. Every other overlay in this library is a
 * React Aria primitive that brings its own keyboard model, and this one does
 * not, so without this work keyboard users could not move the window at all.
 * The title bar is a real control: focus it and the arrow keys move the
 * window, Shift widens the step, and with a modifier the keys resize instead.
 * Home returns it to where it started.
 *
 * `role="dialog"` only when it is modal, and focus is trapped only then, as the
 * catalogue says. A non-modal window that trapped focus could not be left with
 * Tab. A non-modal window announced as a dialog claims an exclusivity it does
 * not have.
 *
 * Bounds are enforced on every change, never corrected afterwards. A window
 * pulled back into the viewport on the next frame visibly jumps. One dragged
 * off a corner can be dropped where its title bar cannot be reached, and then
 * neither pointer nor keyboard can recover it, because both need the handle.
 *
 * The product owns the content, the bounds and persistence. Prismata owns the
 * material, the elevation and the motion. Position and size are reported so a
 * product can remember them.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../styles/cx.js';
import { usePresenceMotion } from '../../motion/ListPresence.js';
import { CloseButton } from '../IconButton/IconButton.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import styles from './FloatingWindow.module.scss';

export interface WindowRect { x: number; y: number; width: number; height: number }

export interface FloatingWindowProps {
  /** The window's accessible name. Required: it is a surface focus moves into. */
  label: string;
  children: ReactNode;
  /** Where and how big it starts. */
  defaultRect?: WindowRect;
  /** Reported on every move and resize, so a product can remember it. */
  onRectChange?: (rect: WindowRect) => void;
  /** Shows the close control in the title row and runs when it is pressed. The
   *  product owns whether the window exists, so without this there is none. */
  onClose?: () => void;
  /** A state family to draw (R4-2). Its own movement, focus and drag are drawn
   *  without it. */
  state?: PrismataStateFamily;
  /**
   * Announce it as a dialog and trap focus inside it. Off by default, because a
   * window that traps focus without being modal cannot be left with Tab.
   */
  isModal?: boolean;
  /** How far one arrow press moves it. Shift multiplies this by ten. */
  step?: number;
  /** Smallest it may become, so it can never be resized past its own handle. */
  minWidth?: number;
  minHeight?: number;
  className?: string;
}

const DEFAULT_RECT: WindowRect = { x: 24, y: 24, width: 360, height: 240 };

export function FloatingWindow({
  label, children, defaultRect = DEFAULT_RECT, onRectChange, onClose, state,
  isModal = false, step = 16, minWidth = 220, minHeight = 120, className,
}: FloatingWindowProps): React.JSX.Element {
  const [rect, setRect] = useState<WindowRect>(defaultRect);
  const initial = useRef(defaultRect);
  const report = useRef(onRectChange);
  report.current = onRectChange;

  /* Clamped on the way in, never corrected on the way out. A window pulled back
     on the next frame visibly jumps, and one dropped past a corner cannot be
     recovered by pointer or keyboard, because both need the title bar. */
  const clamp = useCallback((next: WindowRect): WindowRect => {
    const viewportWidth = typeof window === 'undefined' ? Infinity : window.innerWidth;
    const viewportHeight = typeof window === 'undefined' ? Infinity : window.innerHeight;
    const width = Math.max(minWidth, Math.min(next.width, viewportWidth));
    const height = Math.max(minHeight, Math.min(next.height, viewportHeight));
    return {
      width,
      height,
      x: Math.max(0, Math.min(next.x, viewportWidth - width)),
      y: Math.max(0, Math.min(next.y, viewportHeight - height)),
    };
  }, [minWidth, minHeight]);

  const move = useCallback((next: WindowRect): void => {
    setRect(() => {
      const clamped = clamp(next);
      report.current?.(clamped);
      return clamped;
    });
  }, [clamp]);

  /* Pointer dragging, from the title bar only. It uses pointer capture rather
     than document listeners, so a fast drag that outruns the element keeps the
     window, and releasing outside the viewport still ends the drag. */
  const dragFrom = useRef<{ pointer: number; x: number; y: number; rect: WindowRect } | null>(null);
  /* What the board draws while it is moving or being resized: the window lifts
     and a dashed outline marks where it was, or the size it had. */
  const [gesture, setGesture] = useState<{ kind: 'drag' | 'resize'; from: WindowRect } | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>): void => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragFrom.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, rect };
    setGesture({ kind: 'drag', from: rect });
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>): void => {
    const from = dragFrom.current;
    if (!from || from.pointer !== event.pointerId) return;
    move({
      ...from.rect,
      x: from.rect.x + (event.clientX - from.x),
      y: from.rect.y + (event.clientY - from.y),
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLElement>): void => {
    if (dragFrom.current?.pointer === event.pointerId) { dragFrom.current = null; setGesture(null); }
  };

  /* Resizing from the corner, with the same capture. The keyboard resizes from
     the title bar (a modifier and the arrows), so the corner is a pointer
     affordance and is hidden from assistive technology. */
  const resizeFrom = useRef<{ pointer: number; x: number; y: number; rect: WindowRect } | null>(null);
  const onResizeDown = (event: React.PointerEvent<HTMLElement>): void => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeFrom.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, rect };
    setGesture({ kind: 'resize', from: rect });
  };
  const onResizeMove = (event: React.PointerEvent<HTMLElement>): void => {
    const from = resizeFrom.current;
    if (!from || from.pointer !== event.pointerId) return;
    move({ ...from.rect, width: from.rect.width + (event.clientX - from.x), height: from.rect.height + (event.clientY - from.y) });
  };
  const endResize = (event: React.PointerEvent<HTMLElement>): void => {
    if (resizeFrom.current?.pointer === event.pointerId) { resizeFrom.current = null; setGesture(null); }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
    /* Shift widens the step, and a modifier resizes instead of moving, so a
       keyboard user can fit the window to its content as well as place it. */
    const distance = event.shiftKey ? step * 10 : step;
    const resizing = event.altKey || event.ctrlKey || event.metaKey;
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-distance, 0], ArrowRight: [distance, 0],
      ArrowUp: [0, -distance], ArrowDown: [0, distance],
    };

    if (event.key === 'Home') {
      event.preventDefault();
      move(initial.current);
      return;
    }
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    const [dx, dy] = delta;
    move(resizing
      ? { ...rect, width: rect.width + dx, height: rect.height + dy }
      : { ...rect, x: rect.x + dx, y: rect.y + dy });
  };

  /* The viewport can shrink underneath a window (a rotated phone, a resized
     browser), so the window is clamped again on resize. */
  useEffect(() => {
    const onResize = (): void => { move(rect); };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); };
  }, [move, rect]);

  /* The product shows and hides the window, so the product decides whether
     those are animated. Inside `AnimatePresence` the window plays `drawer-in`
     as it is shown and `drawer-out` before it goes. Rendered without it, the
     window plays nothing. */
  const presence = usePresenceMotion('drawer-in', 'drawer-out');

  const drawn: PrismataStateFamily | undefined = state
    ?? (focusVisible ? 'focus' : gesture?.kind === 'drag' ? 'lift' : undefined);

  return (
    <>
      {/* Where it was, or the size it had: the board's dashed outline. */}
      {gesture ? (
        <span
          aria-hidden="true"
          data-pr-ghost=""
          className={cx(styles['ghost'])}
          style={{
            insetInlineStart: `${gesture.from.x}px`, insetBlockStart: `${gesture.from.y}px`,
            inlineSize: `${gesture.from.width}px`, blockSize: `${gesture.from.height}px`,
          }}
        />
      ) : null}
      <section
        ref={presence as never}
        {...(isModal ? { role: 'dialog', 'aria-modal': true } : {})}
        aria-label={label}
        data-modal={isModal || undefined}
        {...prismataStateProps(drawn)}
        className={cx(styles['window'], 'pr-resin', 'panel', className)}
        style={{
          insetInlineStart: `${rect.x}px`,
          insetBlockStart: `${rect.y}px`,
          inlineSize: `${rect.width}px`,
          blockSize: `${rect.height}px`,
        }}
        /* The ring is the frame's, drawn by core for the focus family, and only
           for keyboard focus (c14qz). */
        onFocus={(event) => { setFocusVisible(event.target.matches(':focus-visible')); }}
        onBlur={() => { setFocusVisible(false); }}
      >
        <div className={cx(styles['header'])}>
          {/* A real control, focusable, named and operable without a pointer. It
              must be a `<button>` and not a `<header role="button">`: HTML-AAM
              does not let a sectioning element be overridden into a widget, so
              axe fails that as `aria-allowed-role`. */}
          <button
            type="button"
            aria-label={`${label} — move or resize with the arrow keys`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
            className={cx(styles['bar'], 'pr-bare')}
          >
            <span className={cx(styles['title'])}>{label}</span>
          </button>
          {onClose ? <CloseButton variant="bare" closes={label} onPress={onClose} className={cx(styles['close'])} /> : null}
        </div>
        {/* The content is a Haze pad, the nest floor inside the frame. */}
        <DrawnScroll className={cx(styles['content'])}>
          {(viewport) => <div className={cx(viewport.className, 'pr-haze', styles['body'])}>{children}</div>}
        </DrawnScroll>
        <span
          aria-hidden="true"
          className={cx(styles['grip'])}
          onPointerDown={onResizeDown}
          onPointerMove={onResizeMove}
          onPointerUp={endResize}
          onPointerCancel={endResize}
        />
      </section>
    </>
  );
}
