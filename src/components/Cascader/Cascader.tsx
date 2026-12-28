'use client';

/* Cascader.
 *
 * Progressive columns narrow a hierarchical choice, such as country, then
 * region, then city. Each column is a real listbox, so the arrow keys work within a level and
 * the whole control is reachable without a pointer.
 *
 * The composed value is announced as a path. The catalogue requires it, and it
 * is why this is not three separate selects. The answer is
 * "United Kingdom / Scotland / Edinburgh", and a reader who hears only
 * "Edinburgh" has lost the part that disambiguates it. The trigger shows the
 * path and announces the path.
 *
 * A branch is marked as one. Without a marker, an option that opens another
 * column looks the same as an option that is the answer, and a reader cannot
 * tell whether choosing it finishes or continues. So a branch carries a chevron,
 * hidden from assistive technology, and visually hidden text saying it opens a
 * further list.
 */
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocale } from 'react-aria';
import {
  DialogTrigger, Button,  Dialog, ListBox, ListBoxItem, type Selection,
} from 'react-aria-components';
import { reachable } from '../../utils/reachable.js';
import { useHoverBend } from '../../theme/useHoverBend.js';
import { prismataStateProps } from '../../theme/state.js';
import { cx } from '../../styles/cx.js';
import { ArrivingPopover } from '../../overlays/ArrivingPopover.js';
import { useFieldMotion } from '../FormField/useInvalidMotion.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { Glyph } from '../../icons/Glyph.js';
import { optionClass } from '../FormField/OptionRow.js';
import { ErrorText } from '../FormField/Message.js';
import styles from './Cascader.module.scss';

export interface CascaderNode {
  value: string;
  label: string;
  /** A branch. Absent or empty means this is an answer. */
  children?: readonly CascaderNode[];
  isDisabled?: boolean;
}

export interface CascaderProps {
  label: ReactNode;
  /** The hierarchy. Lazy loading is the product's job. Pass a deeper tree when it arrives. */
  options: readonly CascaderNode[];
  /** The chosen path, outermost first. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (path: readonly string[]) => void;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  /** What separates the levels when the path is shown and announced. */
  separator?: string;
  /**
   * What each column is a list of, such as `['Country', 'Region', 'City']`. Only
   * the product knows this. Without it, a column is named after the option it
   * hangs from, which is less precise.
   */
  columnLabels?: readonly string[];
  isDisabled?: boolean;
  className?: string;
}

function childrenAt(options: readonly CascaderNode[], path: readonly string[]): readonly CascaderNode[][] {
  const columns: CascaderNode[][] = [[...options]];
  let level: readonly CascaderNode[] = options;

  for (const step of path) {
    const node = level.find((each) => each.value === step);
    if (!node?.children?.length) break;
    columns.push([...node.children]);
    level = node.children;
  }
  return columns;
}

function labelsFor(options: readonly CascaderNode[], path: readonly string[]): string[] {
  const labels: string[] = [];
  let level: readonly CascaderNode[] = options;

  for (const step of path) {
    const node = level.find((each) => each.value === step);
    if (!node) break;
    labels.push(node.label);
    level = node.children ?? [];
  }
  return labels;
}

export function Cascader({
  label, options, value, defaultValue = [], onChange, description, errorMessage,
  placeholder = 'Choose', separator = ' / ', columnLabels, isDisabled = false, className,
}: CascaderProps): React.JSX.Element {
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const path = value ?? uncontrolled;
  const labelId = useId();
  /* The trigger is the field's shell, so it plays the field recipes (R-A3):
     field-focus when it takes focus, field-invalid and field-valid when the
     error appears and goes. The cascader is invalid exactly when it is given
     an error message; it is not a React Aria field, so there is no resolved
     validity to read instead. */
  const isInvalid = Boolean(errorMessage);
  const [shellScope, playShell] = useFieldMotion(isInvalid);

  const set = (next: readonly string[]) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  /* Right goes into the branch that is focused and Left comes back out of it (d133l1). The
     next column may not be drawn yet, and then focus follows once it is. */
  const { direction } = useLocale();
  const lists = useRef<HTMLDivElement | null>(null);
  const enter = useCallback((depth: number): boolean => {
    const column = lists.current?.querySelector(`[data-column="${depth}"]`);
    const option = column?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')
      ?? column?.querySelector<HTMLElement>('[role="option"]:not([aria-disabled="true"])');
    option?.focus();
    return option !== null && option !== undefined;
  }, []);
  /* React Aria draws a list's options a pass after the list, so this looks again on the next
     few frames and then gives up, with focus where it was. */
  const looking = useRef(0);
  const enterWhenDrawn = (depth: number, tries = 20): void => {
    looking.current = requestAnimationFrame(() => {
      if (!enter(depth) && tries > 0) enterWhenDrawn(depth, tries - 1);
    });
  };
  useEffect(() => () => { cancelAnimationFrame(looking.current); }, []);
  const onColumnsKey = (event: KeyboardEvent): void => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    const depth = Number(option?.closest<HTMLElement>('[data-column]')?.dataset['column'] ?? NaN);
    const key = option?.dataset['key'];
    if (Number.isNaN(depth) || key === undefined) return;
    event.preventDefault();
    if ((event.key === 'ArrowRight') === (direction === 'rtl')) {
      if (depth > 0) enter(depth - 1);
      return;
    }
    const node = childrenAt(options, path)[depth]?.find((one) => one.value === key);
    if (!node?.children?.length || node.isDisabled) return;
    if (path[depth] === key) { enter(depth + 1); return; }
    set([...path.slice(0, depth), key]);
    enterWhenDrawn(depth + 1);
  };

  /* A combobox in what it is for: it shows the chosen path and opens the lists it comes
     from. React Aria's trigger is a plain button, and takes no role from its props. */
  const combobox = useCallback((node: HTMLButtonElement | null) => {
    node?.setAttribute('role', 'combobox');
  }, []);

  const columns = childrenAt(options, path);
  const chosen = labelsFor(options, path);
  /* Show the whole path. "Edinburgh" alone loses what disambiguates it. */
  const shown = chosen.join(separator);

  /* A column's name gives its subject. Without a name from the caller, a column
     is named after the option it hangs from, so moving into the children of
     "Scotland" announces "Scotland". A depth name such as "Level 2" is the last
     fallback. */
  const columnName = (depth: number): string => columnLabels?.[depth]
    ?? (depth === 0
      ? (typeof label === 'string' ? label : 'Options')
      : chosen[depth - 1] ?? `Level ${depth + 1}`);

  const { bend, bendProps } = useHoverBend({ isDisabled });

  return (
    <div className={cx(styles['field'], className)} {...(isDisabled ? { 'data-disabled': true } : {})}>
      <span id={labelId} className={cx(styles['label'])}>{label}</span>
      <DialogTrigger>
        <div
          ref={shellScope as never}
          {...prismataStateProps(bend)}
          {...bendProps}
          onFocus={(event) => { bendProps.onFocus?.(event); void playShell('field-focus'); }}
          {...(isInvalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : {})}
          className={cx(styles['shell'], 'pr-field-shell block')}
        >
          <Button
            ref={combobox}
            aria-labelledby={labelId}
            isDisabled={isDisabled}
            {...(isInvalid ? { 'data-invalid': true } : {})}
            className={cx(styles['trigger'])}
          >
            <span className={cx(styles['value'], shown ? undefined : styles['placeholder'])}>
              {shown || placeholder}
            </span>
            <span className={cx(styles['disclosure'])} aria-hidden="true"><Glyph name="chevron" /></span>
          </Button>
        </div>
        <ArrivingPopover recipe="menu-in" exit="menu-out" className={cx(styles['popover'], 'pr-frost')}>
          <Dialog aria-labelledby={labelId} className={cx(styles['columns'])}>
            <div ref={lists} className={cx(styles['lists'])} onKeyDown={onColumnsKey}>
            {columns.map((column, depth) => (
              <div key={depth} data-column={depth} className={cx(styles['place'])}>
              <DrawnScroll maxBlockSize="40vh">
              {(viewport) => (
              <ListBox
                aria-label={columnName(depth)}
                items={column}
                selectionMode="single"
                selectedKeys={path[depth] ? new Set([path[depth]!]) : new Set<string>()}
                onSelectionChange={(keys: Selection) => {
                  const [chosen] = keys === 'all' ? [] : [...keys];
                  if (chosen === undefined) return;
                  set([...path.slice(0, depth), String(chosen)]);
                }}
                className={cx(viewport.className, styles['column'])}
              >
                {(node: CascaderNode) => {
                  const isBranch = Boolean(node.children?.length);
                  return (
                    <ListBoxItem
                      id={node.value}
                      /* `textValue` keeps typeahead on the label alone, so typing
                         "Uni" still finds it. */
                      textValue={node.label}
                      {...reachable(node.isDisabled)}
                      className={(state) => optionClass(styles['option'], { isFocused: state.isFocused || state.isSelected, isHovered: state.isHovered })}
                    >
                      <span>{node.label}</span>
                      {/* A branch says in its name that it opens something, so
                          a reader can tell whether choosing finishes or
                          continues. It is text because React Aria's collection
                          items do not forward arbitrary ARIA attributes, and
                          the chevron is hidden from assistive technology. */}
                      {isBranch ? (
                        <>
                          <VisuallyHidden as="span">, opens a further list</VisuallyHidden>
                          <span className={cx(styles['branch'])} aria-hidden="true"><Glyph name="chevron-right" size={18} room /></span>
                        </>
                      ) : null}
                    </ListBoxItem>
                  );
                }}
              </ListBox>
              )}
              </DrawnScroll>
              </div>
            ))}
            </div>
          </Dialog>
        </ArrivingPopover>
      </DialogTrigger>
      {description ? <span className={cx(styles['description'])}>{description}</span> : null}
      {errorMessage ? <ErrorText role="alert">{errorMessage}</ErrorText> : null}
    </div>
  );
}
