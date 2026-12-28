'use client';

/* Select and NativeSelect.
 *
 * Two components, because the catalogue asks for two. A native select is the
 * right answer more often than a built one. On a phone it opens the platform
 * picker (a wheel, a full-screen list), which is faster, familiar, and works with
 * every assistive technology the platform ships. A built listbox is right when
 * the options need more than text: an icon, a description, a swatch.
 * `NativeSelect` exists so the native one can be chosen as a first choice.
 *
 * `NativeSelect` never restyles its options. The catalogue says so, and browsers
 * enforce it on most platforms. Prismata owns the shell around it and keeps the
 * platform's disclosure arrow uncovered.
 *
 * `Select` is React Aria's listbox. The selected option carries a check at its
 * end, which is the one place a check marks a choice (core 5.1.0); the option
 * under the pointer or the keyboard is a Haze pill. The popover is Frost,
 * because a transient overlay is Frost and never Resin, and its list scrolls in
 * core's drawn scroll area. A native select's popup belongs to the platform, so
 * its scrolling cannot be reached from here.
 */
import { forwardRef, useId, useRef, type ReactNode, type SelectHTMLAttributes } from 'react';
import {
  Select as AriaSelect, SelectValue, Label,  ListBox, ListBoxItem,
  Text, type SelectProps as AriaSelectProps,
} from 'react-aria-components';
import type { PrismataStateFamily } from '../../theme/state.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { reachable, useGuardedKey } from '../../utils/reachable.js';
import { useHoverBend } from '../../theme/useHoverBend.js';
import { prismataStateProps } from '../../theme/state.js';
import { cx } from '../../styles/cx.js';
import { ArrivingPopover } from '../../overlays/ArrivingPopover.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { Glyph } from '../../icons/Glyph.js';
import { OptionContent, optionClass } from '../FormField/OptionRow.js';
import { declaredInvalid } from '../FormField/useInvalidMotion.js';
import { FieldButtonShell } from '../FormField/FieldShell.js';
import { ErrorMessage, ErrorText } from '../FormField/Message.js';
import styles from './Select.module.scss';

export interface SelectOption {
  value: string;
  label: ReactNode;
  /** Announced and shown beneath the label, for options that need explaining. */
  description?: ReactNode;
  isDisabled?: boolean;
}

export interface SelectProps extends Omit<AriaSelectProps<SelectOption>, 'className' | 'style' | 'children'> {
  label: ReactNode;
  options: readonly SelectOption[];
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  /** Keep the label for assistive technology and off the page. */
  hideLabel?: boolean;
  /** Words before the chosen value, inside the field: "Sort:". */
  prefix?: ReactNode;
  className?: string;
  /** Draws a state family on purpose, where no DOM state says it (R4-2). */
  state?: PrismataStateFamily;
}

export function Select({
  label, options, description, errorMessage, placeholder = 'Choose one', hideLabel = false, prefix, className, state,
  value, defaultValue, onChange, selectedKey, defaultSelectedKey, onSelectionChange, onOpenChange, ...props
}: SelectProps): React.JSX.Element {
  /* While the list is closed, Left and Right choose the next option without opening it. */
  const isOpen = useRef(props.isOpen ?? props.defaultOpen ?? false);
  const [chosen, choose] = useGuardedKey({
    value: value === undefined ? selectedKey : value,
    initial: defaultValue ?? defaultSelectedKey,
    onChange: (next) => { onChange?.(next); onSelectionChange?.(next); },
    items: options.map((option) => ({ id: option.value, isDisabled: option.isDisabled })),
  }, () => !isOpen.current);

  return (
    <AriaSelect {...props} value={chosen} onChange={choose} onOpenChange={(open) => { isOpen.current = open; onOpenChange?.(open); }} {...declaredInvalid(props.isInvalid, errorMessage)} className={cx(styles['field'], className)}>
      {({ isInvalid }) => (
      <>
      {hideLabel ? <VisuallyHidden><Label>{label}</Label></VisuallyHidden> : <Label className={cx(styles['label'])}>{label}</Label>}
      {/* The validity React Aria resolved, not the one the caller declared, so a
          server's rejection moves the field exactly as a local rule would. */}
      <FieldButtonShell isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')} triggerClassName={cx(styles['trigger'])}>
        <SelectValue className={cx(styles['value'])}>
          {({ selectedText, isPlaceholder }) => (
            <span className={cx(isPlaceholder ? styles['placeholder'] : undefined)}>
              {prefix ? <>{prefix} </> : null}{isPlaceholder ? placeholder : selectedText}
            </span>
          )}
        </SelectValue>
        <span className={cx(styles['disclosure'])} aria-hidden="true"><Glyph name="chevron" /></span>
      </FieldButtonShell>
      {description ? (
        <Text slot="description" className={cx(styles['description'])}>{description}</Text>
      ) : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      {/* Frost: a transient overlay is Frost, never Resin. */}
      <ArrivingPopover recipe="menu-in" exit="menu-out" className={cx(styles['popover'], 'pr-frost')}>
        {/* Core's drawn scrollbar, on the list that scrolls. */}
        <DrawnScroll maxBlockSize="40vh">
          {(viewport) => (
            <ListBox items={options} className={cx(viewport.className, styles['list'])}>
              {(option) => (
                <ListBoxItem
                  id={option.value}
                  textValue={typeof option.label === 'string' ? option.label : option.value}
                  {...reachable(option.isDisabled)}
                  className={(state) => optionClass(styles['option'], state)}
                >
                  {({ isSelected }) => (
                    <OptionContent isSelected={isSelected} checkClassName={styles['check']}>{option.label}</OptionContent>
                  )}
                </ListBoxItem>
              )}
            </ListBox>
          )}
        </DrawnScroll>
      </ArrivingPopover>
      </>
      )}
    </AriaSelect>
  );
}

export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/**
 * A real `select`. Use it whenever the options are plain text. On a phone it
 * opens the platform picker, which is faster and works with everything.
 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { label, description, errorMessage, className, children, id, ...props },
  ref,
) {
  const invalid = Boolean(errorMessage);
  const { bend, bendProps } = useHoverBend({ isDisabled: props.disabled ?? false });
  /* The label, the description and the error are bound by id whether or not
     the caller passes one. Without this a select with no `id` had a label
     pointing at nothing and messages joined to nothing. */
  const generated = useId();
  const fieldId = id ?? generated;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;
  const describedBy = [
    props['aria-describedby'],
    description ? descriptionId : null,
    errorMessage ? errorId : null,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cx(styles['field'], className)} {...(props.disabled ? { 'data-disabled': true } : {})}>
      <label htmlFor={fieldId} className={cx(styles['label'])}>{label}</label>
      <div className={cx(styles['shell'], 'pr-field-shell block')} {...prismataStateProps(bend)} {...bendProps} {...(invalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : {})}>
        <select
          {...props}
          id={fieldId}
          ref={ref}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cx(styles['control'], styles['native'])}
        >
          {children}
        </select>
        <span className={cx(styles['disclosure'], styles['nativeDisclosure'])} aria-hidden="true"><Glyph name="chevron" /></span>
      </div>
      {description ? <span id={descriptionId} className={cx(styles['description'])}>{description}</span> : null}
      {errorMessage ? <ErrorText id={errorId} role="alert">{errorMessage}</ErrorText> : null}
    </div>
  );
});
