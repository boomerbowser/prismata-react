'use client';

/* The cell pickers: month, year and clock, as the board draws them (build.js
 * cellsCell): a Frost panel, a Resin band inside it, a heading 24 in, and Haze
 * cells that are pills 40 high. A chosen cell dips under the selected tint, the
 * focused one takes core's ring, a disabled one goes quiet.
 *
 * Each is a radio group, so the arrow keys move between cells, the chosen cell
 * is `aria-checked`, and a form reads a value. The heading and the paging
 * buttons are the picker's own: a month picker pages by year, a year picker by
 * twelve years.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { RadioGroup, Radio, Label, Text, Button, Heading } from 'react-aria-components';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import type { PrismataStateFamily } from '../../theme/state.js';
import { prismataStateProps } from '../../theme/state.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { ErrorMessage } from '../FormField/Message.js';
import styles from './CellPicker.module.scss';

export interface PickerCell {
  key: string;
  label: string;
  isDisabled?: boolean;
}

export interface CellPickerProps {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  name?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  className?: string;
  state?: PrismataStateFamily;
  /** The words above the cells: the year, the span of years, "Time". */
  heading: ReactNode;
  /** Paging, where the cells are one page of more. */
  onPrevious?: () => void;
  onNext?: () => void;
  previousLabel?: string;
  nextLabel?: string;
  cells: PickerCell[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  /** Year and clock cells are as wide as their widest label, month cells 40 (the board). */
  wide?: boolean;
  /** Bounds the cells and draws core's scrollbar past it. */
  maxBlockSize?: string;
}

export function CellPicker({
  label, description, errorMessage, name, isRequired, isDisabled, isInvalid, className, state,
  heading, onPrevious, onNext, previousLabel = 'Previous', nextLabel = 'Next',
  cells, selectedKey, onSelect, wide = false, maxBlockSize,
}: CellPickerProps): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  /* A list that scrolls opens with the chosen cell in view. */
  useEffect(() => {
    if (maxBlockSize) root.current?.querySelector<HTMLElement>('[data-selected]')?.scrollIntoView({ block: 'nearest' });
  }, [maxBlockSize, selectedKey]);
  /* Disabled cells take no focus, so a list that scrolls takes it itself. */
  const grid = (viewport: { className: string } | null): ReactNode => (
    <div className={cx(viewport?.className, styles['cells'], wide && styles['wide'], viewport && styles['scrolls'])} {...(viewport && isDisabled ? { tabIndex: 0 } : {})}>
      {cells.map((cell) => (
        <Radio
          key={cell.key}
          value={cell.key}
          isDisabled={cell.isDisabled ?? false}
          className={cx('pr-haze', styles['cell'])}
        >
          {cell.label}
        </Radio>
      ))}
    </div>
  );
  return (
    <RadioGroup
      value={selectedKey}
      onChange={onSelect}
      orientation="horizontal"
      {...(name ? { name } : {})}
      {...(isRequired ? { isRequired } : {})}
      {...(isDisabled ? { isDisabled } : {})}
      {...(isInvalid || errorMessage ? { isInvalid: true } : {})}
      className={cx(styles['field'], className)}
    >
      <Label className={cx(styles['label'])}>{label}</Label>
      <div
        className={cx('pr-frost', styles['panel'])}
        {...prismataStateProps(state)}
        {...(isInvalid || errorMessage ? { 'data-prismata-signal': 'danger' } : {})}
      >
        <div ref={root} className={cx('pr-resin', styles['band'])}>
          <div className={cx(styles['head'])}>
            <Heading level={3} className={cx(styles['heading'])}>{heading}</Heading>
            {onPrevious || onNext ? (
              <div className={cx(styles['nav'])}>
                <Button aria-label={previousLabel} isDisabled={!onPrevious || (isDisabled ?? false)} onPress={() => onPrevious?.()} className={cx(styles['navButton'], 'pr-bare')}><Glyph name="chevron-left" /></Button>
                <Button aria-label={nextLabel} isDisabled={!onNext || (isDisabled ?? false)} onPress={() => onNext?.()} className={cx(styles['navButton'], 'pr-bare')}><Glyph name="chevron-right" /></Button>
              </div>
            ) : null}
          </div>
          {maxBlockSize ? <DrawnScroll maxBlockSize={maxBlockSize}>{grid}</DrawnScroll> : grid(null)}
        </div>
      </div>
      {description ? <Text slot="description" className={cx(styles['description'])}>{description}</Text> : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
    </RadioGroup>
  );
}
