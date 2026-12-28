/* A disabled item that can still be reached (d133l1).
 *
 * The arrow keys stop on it, a screen reader says that it is there and disabled, and
 * nothing it is told to do happens. React Aria's own `isDisabled` takes an item out of the
 * keyboard's way altogether, so a reader never learns that the command exists. The item is
 * left enabled as far as React Aria knows, and its element says and does the rest.
 *
 * For options and menu items, which are chosen by a press of their own. A list that also
 * selects in other ways (Shift with an arrow, Select all, type-ahead on a closed trigger)
 * drops the disabled ones from what it is handed: `withoutDisabled`.
 */
import { useState } from 'react';
import type { JSX, KeyboardEvent, ReactElement } from 'react';
import type { Key, Selection } from 'react-aria-components';

const PRESSES = [
  'onClick', 'onDoubleClick', 'onPointerDown', 'onPointerUp', 'onMouseDown', 'onMouseUp',
  'onTouchStart', 'onTouchEnd', 'onKeyUp', 'onDragStart',
] as const;

type Dom = JSX.IntrinsicElements['div'];

/** What to spread on a React Aria item in place of `isDisabled`. `said` is anything else its
 *  element has to say that React Aria doesn't know, such as that it is checked. */
export function reachable(isDisabled: boolean | undefined, said?: Pick<Dom, 'role' | 'aria-checked'>): { render?: (props: object) => ReactElement } {
  if (!isDisabled) return said ? { render: (props) => <div {...props} {...said} /> } : {};
  return {
    render: (all) => {
      const given = all as Dom;
      const props: Dom = { ...given };
      for (const press of PRESSES) delete props[press];
      const { onKeyDown } = given;
      return (
        <div
          {...props}
          {...said}
          aria-disabled="true"
          data-disabled="true"
          /* A press keeps focus where it is, and goes no further than the item. */
          onMouseDown={(event) => { event.preventDefault(); }}
          onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}
          onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); return; }
            onKeyDown?.(event);
          }}
        />
      );
    },
  };
}

/** A new selection less what can't be chosen. One that was already chosen stays. */
export function withoutDisabled(next: Selection, all: readonly { id: Key; isDisabled?: boolean | undefined }[], was: ReadonlySet<Key>): Set<Key> {
  const wanted = next === 'all' ? all.map((one) => one.id) : [...next];
  const off = new Set(all.filter((one) => one.isDisabled).map((one) => one.id));
  return new Set([...wanted.filter((id) => !off.has(id)), ...[...was].filter((id) => off.has(id))]);
}

interface GuardedKey {
  /** What is chosen, where the product holds it. */
  value: Key | null | undefined;
  initial: Key | null | undefined;
  onChange: (next: Key | null) => void;
  items: readonly { id: Key; isDisabled?: boolean | undefined }[];
}

/**
 * One chosen key that is never a disabled one, for a list that can choose without a press
 * on an item: a select's closed trigger, or tabs that open as they take focus.
 *
 * Stepping onto a disabled one from its neighbour goes on past it, where `isStepping` says
 * that the arrows move the value itself. Anything else is refused.
 */
export function useGuardedKey({ value, initial, onChange, items }: GuardedKey, isStepping: () => boolean): [Key | null, (next: Key | null) => void] {
  const [own, setOwn] = useState<Key | null>(initial ?? null);
  const current = value === undefined ? own : value;
  const set = (next: Key | null): void => {
    let to = next;
    const at = items.findIndex((one) => one.id === next);
    if (at >= 0 && items[at]!.isDisabled) {
      const from = items.findIndex((one) => one.id === current);
      const way = Math.sign(at - from);
      if (!isStepping() || Math.abs(at - from) !== 1) return;
      const past = way > 0 ? items.slice(at) : items.slice(0, at + 1).reverse();
      const open = past.find((one) => !one.isDisabled);
      if (!open) return;
      to = open.id;
    }
    if (value === undefined) setOwn(to);
    if (to !== current) onChange(to);
  };
  return [current, set];
}
