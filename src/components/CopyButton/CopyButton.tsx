'use client';

/* CopyButton.
 *
 * Copies a value and says so.
 *
 *   - The confirmation is announced as well as drawn. A label that changes
 *     from "Copy" to "Copied" is a visual change a screen reader may never
 *     mention, so the message also goes to a live region. Without it the control
 *     appears to do nothing.
 *   - It says what it copied. "Copied" alone refers to something the reader
 *     cannot see. The label names the thing, which also tells several copy
 *     buttons on one page apart.
 *
 * `copy-confirm` is the recipe Prismata's catalogue assigns this. It plays on the
 * state change, not on the click, so a keyboard user sees it too. The confirmation then
 * stays for core's `hold`, counted from when that recipe has settled (CONTRACT §12): at a
 * slower motion speed it is read for as long, after a longer movement.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getRecipe, useMotion } from '../../motion/useMotion.js';
import { usePrismataTheme } from '../../theme/PrismataProvider.js';
import { prismataHolds } from '../../theme/tokens.generated.js';
import { useFitMotion } from '../../motion/useFitMotion.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { Button, type ButtonProps } from '../Button/Button.js';
import { Glyph } from '../../icons/Glyph.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';

export interface CopyButtonProps extends Omit<ButtonProps, 'onPress' | 'children'> {
  /** What to copy. */
  value: string;
  /** What the control does, naming the thing. Also its accessible name. */
  label?: string;
  /** What is copied, such as "the TypeScript sample". Heard after the label and in the
   *  confirmation, for a button whose place already shows it. */
  subject?: string;
  /** What it says once copied. */
  copiedLabel?: string;
  /** What it says when the clipboard refused. */
  errorLabel?: string;
  /** How long the confirmation, or the word that it failed, stays once its movement has
   *  settled. Core's 2 seconds by default. */
  resetAfterMs?: number;
  /** The icon's size in px: 20, as the board draws the button. A code block's is 12, and one line of code's is 16. */
  iconSize?: number;
}

export function CopyButton({
  value, label = 'Copy', subject, copiedLabel = 'Copied', errorLabel = 'Couldn’t copy', resetAfterMs, iconSize = 20, ...props
}: CopyButtonProps): React.JSX.Element {
  const [outcome, setOutcome] = useState<'copied' | 'failed' | null>(null);
  const copied = outcome === 'copied';
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [confirm, play] = useMotion();
  const { resolveDuration } = usePrismataTheme();

  /* The label changes with the outcome, and the button takes the new one's width
     (growth pattern B). */
  const button = useRef<HTMLElement | null>(null);
  useFitMotion(button);
  const merged = useMemo(() => mergeRefs(button as never, confirm as never), [confirm]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  /* Core gives each outcome its own hold: "Copied", and since 5.14.0 "Couldn't copy". */
  const hold = useCallback((state: 'copied' | 'error', after = 0): void => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = null; setOutcome(null); }, after + (resetAfterMs ?? prismataHolds['copy-button'][state]));
  }, [resetAfterMs]);

  /* `copy-confirm` plays when the clipboard write has resolved, never on the press, and
     not when the label reverts. The hold starts when it settles. A tab in the background
     may never finish a movement, so the recipe's own length is the most it waits. */
  useEffect(() => {
    if (!copied) return undefined;
    let current = true;
    hold('copied', resolveDuration(getRecipe('copy-confirm')?.duration ?? 0));
    void play('copy-confirm').then(() => { if (current) hold('copied'); });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per confirmation, whatever else changes under it
  }, [copied]);

  const copy = useCallback(async () => {
    const settle = (next: 'copied' | 'failed'): void => {
      setOutcome(next);
      hold(next === 'copied' ? 'copied' : 'error');
    };
    try {
      await navigator.clipboard.writeText(value);
      settle('copied');
    } catch {
      /* Denied permission, or no clipboard at all. It never claims a copy that did
         not happen, and it says so: a control that shows nothing appears broken.
         The value is still on screen to select. */
      settle('failed');
    }
  }, [value, hold]);

  return (
    <>
      {/* 04 Copy button: its glyph and label change with the outcome, and the pad
          takes that status's pair until it resets. */}
      <Button
        {...props}
        ref={merged as never}
        {...(outcome ? { signal: copied ? 'success' as const : 'danger' as const } : {})}
        onPress={() => void copy()}
      >
        <Glyph name={copied ? 'check' : outcome ? 'alert' : 'copy'} size={iconSize} />
        {/* An icon alone keeps the words for anyone who cannot see the glyph change. */}
        {props.iconOnly
          ? <VisuallyHidden as="span">{copied ? copiedLabel : outcome ? errorLabel : label}</VisuallyHidden>
          : copied ? copiedLabel : outcome ? errorLabel : label}
        {subject && !outcome ? <>{' '}<VisuallyHidden as="span">{subject}</VisuallyHidden></> : null}
      </Button>
      {/* Announced as well as drawn. A label change is visual only, so the
          live region speaks it. */}
      <VisuallyHidden as="div" role="status" aria-live="polite">
        {outcome ? `${copied ? copiedLabel : errorLabel}: ${subject ?? label}` : ''}
      </VisuallyHidden>
    </>
  );
}
