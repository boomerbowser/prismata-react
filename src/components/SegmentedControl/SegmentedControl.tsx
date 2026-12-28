'use client';

/* SegmentedControl.
 *
 * Radio group semantics. The catalogue asks for them by name and rules out the
 * alternative: "never `aria-selected` outside a tablist". A segmented control
 * that borrows tab semantics announces its options as tabs, and a reader then
 * expects a panel to change, which this control does not do.
 *
 * Selection is weight and the primary fill. The fill is Prismata's dock, which the
 * catalogue names for this control. The weight keeps selection off colour alone,
 * because it is typographic and survives greyscale, forced colours and a poor
 * screen. In forced colours the fill goes and a ring takes its place, because
 * Chromium's text backplate erases a filled label.
 *
 * Segments are never squeezed. Where they don't all fit, the control is a select with
 * the same choices and the same value (CONTRACT 10), and it goes back when there is
 * room.
 */
import { useRef, useState, type ReactNode } from 'react';
import {
  RadioGroup, Radio, Label, Text, type RadioGroupProps,
} from 'react-aria-components';
import { cx } from '../../styles/cx.js';
import { useTravelMotion } from '../../motion/useTravelMotion.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { ErrorMessage } from '../FormField/Message.js';
import { Select } from '../Select/Select.js';
import { useSegmentsFit } from './useSegmentsFit.js';
import styles from './SegmentedControl.module.scss';

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  isDisabled?: boolean;
}

export interface SegmentedControlProps extends Omit<RadioGroupProps, 'className' | 'style' | 'children'> {
  label: ReactNode;
  /** The options, in order. */
  options: readonly SegmentedOption[];
  description?: ReactNode;
  errorMessage?: ReactNode;
  /** Hide the label visually. It stays the group's accessible name. */
  labelHidden?: boolean;
  className?: string;
}

export function SegmentedControl({
  label, options, description, errorMessage, labelHidden = false, className,
  value: given, defaultValue, onChange, ...props
}: SegmentedControlProps): React.JSX.Element {
  /* A hidden label still has to name the group. Only a string can become an
     `aria-label`, so a rich label is rendered visually hidden instead. Dropping
     it would leave the group unnamed. */
  const hiddenStringLabel = labelHidden && typeof label === 'string' ? label : undefined;
  /* The selection is Prismata's pill behind the chosen segment, and it travels
     when a person chooses another (D-37). React Aria marks the chosen
     segment's label `data-selected`. */
  const { planeRef } = useTravelMotion('selection-travel', 'label[data-selected]');
  /* The value is held here, because it outlives whichever of the two is drawn. */
  const [chosen, setChosen] = useState<string | null>(defaultValue ?? null);
  const value = given === undefined ? chosen : given;
  const choose = (next: string): void => { setChosen(next); onChange?.(next); };
  const holder = useRef<HTMLDivElement>(null);
  const { fits, needs } = useSegmentsFit(holder, options.map((option) => (typeof option.label === 'string' ? option.label : option.value)).join('\n'));

  if (!fits) {
    return (
      <div ref={holder} className={cx(styles['holder'])}>
        {/* Holds the segments' width open, so the holder shows when there is room again. */}
        <span aria-hidden="true" className={cx(styles['room'])} style={{ inlineSize: needs }} />
        <Select
          label={labelHidden ? <VisuallyHidden as="span">{label}</VisuallyHidden> : label}
          options={options}
          value={value}
          onChange={(next) => { if (next !== null) choose(String(next)); }}
          {...(description === undefined ? {} : { description })}
          {...(errorMessage === undefined ? {} : { errorMessage })}
          {...(props.isDisabled === undefined ? {} : { isDisabled: props.isDisabled })}
          {...(props.isRequired === undefined ? {} : { isRequired: props.isRequired })}
          {...(props.isInvalid === undefined ? {} : { isInvalid: props.isInvalid })}
          {...(props.name === undefined ? {} : { name: props.name })}
          {...(className === undefined ? {} : { className })}
        />
      </div>
    );
  }

  return (
    /* A radio group, not a tablist. The options are mutually exclusive values,
       not views, and screen readers announce the two differently. */
    <div ref={holder} className={cx(styles['holder'])}>
    <RadioGroup
      {...props}
      value={value}
      onChange={choose}
      className={cx(styles['group'], className)}
      {...(hiddenStringLabel ? { 'aria-label': hiddenStringLabel } : {})}
    >
      {labelHidden
        ? (hiddenStringLabel ? null : <VisuallyHidden as="span"><Label>{label}</Label></VisuallyHidden>)
        : <Label className={cx(styles['legend'])}>{label}</Label>}
      <div ref={planeRef} data-segments="" className={cx(styles['strip'], 'pr-group')}>
        {options.map((option) => <Segment key={option.value} option={option} />)}
      </div>
      {description ? (
        <Text slot="description" className={cx(styles['description'])}>{description}</Text>
      ) : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
    </RadioGroup>
    </div>
  );
}

/* One segment. Its selection is drawn by the strip's pill, which moves to it;
   the segment itself does not move (D-37 replaced `selection`'s squash here
   with `selection-travel`). */
function Segment({ option }: { option: SegmentedOption }): React.JSX.Element {
  return (
    <Radio
      value={option.value}
      isDisabled={option.isDisabled ?? false}
      className={cx(styles['segment'], 'pr-control')}
    >
      {option.label}
    </Radio>
  );
}
