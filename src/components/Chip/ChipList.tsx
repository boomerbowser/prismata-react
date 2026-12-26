'use client';

/* The values of a field as one horizontal list (d133l1): one tab stop however many there
 * are, the arrow keys along it, and Delete or Backspace on the one that is focused. The
 * cross on each chip is the same removal for a pointer. It is not a control of its own,
 * because an option can't hold one that a screen reader could reach.
 *
 * Focus is never lost with the chip that had it: it goes to the next one, to the last when
 * there is no next, and back to the field when there are none.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { useIsPresent } from 'motion/react';
import { useLocale } from 'react-aria';
import { ListPresence } from '../../motion/ListPresence.js';
import { PresentChip } from './PresentChip.js';
import styles from './Chip.module.scss';

export interface ChipListProps {
  /** The values, each its own key and label. */
  values: readonly string[];
  /** The element that names the field. */
  labelledBy: string;
  onRemove: (value: string) => void;
  /** The input the chips stand before. Arrowing past the last chip goes to it. */
  entry: RefObject<HTMLInputElement | null>;
  isDisabled?: boolean;
}

export function ChipList({ values, labelledBy, onRemove, entry, isDisabled = false }: ChipListProps): React.JSX.Element {
  const chips = useRef(new Map<string, HTMLElement>());
  const [active, setActive] = useState<string | null>(null);
  const { direction } = useLocale();
  /* The chip the arrow keys come back to; the last one until somebody has been here. */
  const stop = active !== null && values.includes(active) ? active : values.at(-1);

  /* Where focus goes once a removal has been drawn. */
  const next = useRef<{ from: string; to: string | undefined } | null>(null);
  useEffect(() => {
    if (!next.current || values.includes(next.current.from)) return;
    const target = next.current.to === undefined ? entry.current : chips.current.get(next.current.to);
    next.current = null;
    target?.focus();
  }, [values, entry]);

  /* From the start of the input, Left steps onto the last chip. */
  useEffect(() => {
    const input = entry.current;
    if (!input) return undefined;
    const back = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const onKey = (event: globalThis.KeyboardEvent): void => {
      const last = values.at(-1);
      if (event.key !== back || last === undefined || input.selectionStart !== 0 || input.selectionEnd !== 0) return;
      event.preventDefault();
      chips.current.get(last)?.focus();
    };
    input.addEventListener('keydown', onKey);
    return () => { input.removeEventListener('keydown', onKey); };
  }, [entry, values, direction]);

  const onKeyDown = (event: KeyboardEvent, value: string): void => {
    const at = values.indexOf(value);
    const along = direction === 'rtl' ? -1 : 1;
    const go = (to: number): void => {
      event.preventDefault();
      if (to >= values.length) entry.current?.focus();
      else chips.current.get(values[Math.max(0, to)]!)?.focus();
    };
    switch (event.key) {
      case 'ArrowRight': go(at + along); break;
      case 'ArrowLeft': go(at - along); break;
      case 'Home': go(0); break;
      case 'End': go(values.length - 1); break;
      case 'Delete':
      case 'Backspace':
        event.preventDefault();
        next.current = { from: value, to: values[at + 1] ?? values[at - 1] };
        onRemove(value);
        break;
      default: break;
    }
  };

  return (
    <div
      role={values.length ? 'listbox' : undefined}
      aria-labelledby={values.length ? labelledBy : undefined}
      aria-orientation={values.length ? 'horizontal' : undefined}
      aria-disabled={values.length && isDisabled ? true : undefined}
      className={styles['list']}
    >
      <ListPresence>
        {values.map((value) => (
          <Option
            key={value}
            value={value}
            isStop={value === stop && !isDisabled}
            register={(node) => { if (node) chips.current.set(value, node); else chips.current.delete(value); }}
            onFocus={() => { setActive(value); }}
            onKeyDown={(event) => { onKeyDown(event, value); }}
            onRemove={isDisabled ? undefined : () => { next.current = null; onRemove(value); entry.current?.focus(); }}
          />
        ))}
      </ListPresence>
    </div>
  );
}

function Option({ value, isStop, register, onFocus, onKeyDown, onRemove }: {
  value: string;
  isStop: boolean;
  register: (node: HTMLElement | null) => void;
  onFocus: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onRemove: (() => void) | undefined;
}): React.JSX.Element {
  /* A chip on its way out is only a picture of one. */
  const isPresent = useIsPresent();
  return (
    <div
      {...(isPresent ? {
        ref: register, role: 'option', 'aria-selected': false, 'aria-label': value,
        'aria-keyshortcuts': 'Delete', tabIndex: isStop ? 0 : -1, onFocus, onKeyDown,
      } : { 'aria-hidden': true })}
      className={styles['option']}
      /* The field sends a press on itself to the input. One on a chip stays with the chip. */
      onClick={(event) => { event.stopPropagation(); event.currentTarget.focus(); }}
    >
      <PresentChip {...(onRemove ? { onRemove } : {})} removal="pointer">{value}</PresentChip>
    </div>
  );
}
