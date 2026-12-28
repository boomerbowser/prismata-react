'use client';

/* SearchInput.
 *
 * React Aria's SearchField gives it `type="search"`, Escape to clear, and a clear
 * button that is a real named control.
 *
 * The catalogue asks for it to sit "inside a search landmark", and this component
 * leaves that to the page. A landmark is a statement about the page
 * ("this is the search for this view"). A component that emitted one on every
 * render would give a page with a header search and a filter box two search
 * landmarks, which is worse than none. `landmark` is offered, off by default, so
 * the page decides.
 *
 * The leading icon is decoration and is `aria-hidden` with pointer events off.
 * Making it pressable would put a tab stop in front of the field for something
 * that does nothing.
 *
 * Loading is announced. A spinner that only spins tells a reader who cannot see
 * it that nothing is happening, so the state is a live region as well as a mark.
 * Debounce and the results are the product's. Prismata renders the state it is
 * told about and never decides when a search has started.
 */
import { forwardRef, type ReactNode } from 'react';
import {
  SearchField, Label, Input, Button, Text, type SearchFieldProps,
} from 'react-aria-components';
import type { PrismataStateFamily } from '../../theme/state.js';
import { cx } from '../../styles/cx.js';
import { FieldGroupShell } from '../FormField/FieldShell.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { ErrorMessage } from '../FormField/Message.js';
import { Glyph } from '../../icons/Glyph.js';
import styles from './SearchInput.module.scss';

export interface SearchInputProps extends Omit<SearchFieldProps, 'className' | 'style' | 'children'> {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  /**
   * Whether a search is running. It is announced as well as drawn, because a
   * spinner says nothing to a reader who cannot see it.
   */
  isLoading?: boolean;
  /**
   * Wrap the field in a `search` landmark. Off by default: a landmark is a
   * statement about the page, and two of them is worse than none.
   */
  landmark?: boolean;
  className?: string;
  /** Draws a state family on purpose, where no DOM state says it (R4-2). */
  state?: PrismataStateFamily;
  style?: React.CSSProperties;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { label, description, errorMessage, placeholder, isLoading = false, landmark = false, className, style, state, ...props },
  forwardedRef,
) {
  const field = (
    <SearchField
      {...props}
      className={cx(styles['field'], className)}
      {...(style ? { style } : {})}
    >
      {({ isInvalid, isEmpty }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The field shell plays Prismata's field motion: `field-focus` as focus
          arrives, `field-invalid` and `field-valid` on the validity React Aria
          resolved. */}
      <FieldGroupShell
        isInvalid={isInvalid}
        isBusy={isLoading}
        className={cx(styles['shell'], 'pr-field-shell block')}
      >
        {/* Decoration: hidden from assistive technology, and not pressable. While
            a search runs, the ring stands where the magnifier does (the board's
            held field), and core shows it on the busy shell. */}
        <span className={cx(styles['leadingIcon'])} aria-hidden="true">
          {isLoading ? <span className="pr-loading-ring" /> : <Glyph name="search" />}
        </span>
        <Input
          ref={forwardedRef}
          className={cx(styles['control'])}
          {...(placeholder ? { placeholder } : {})}
        />
        {/* Only while there is something to clear: core draws it in `filled` and in
            no other state. React Aria marks the field empty and leaves the button
            in place, where it would be a control that does nothing. */}
        {isEmpty ? null : <Button className={cx(styles['inlineAction'], 'pr-bare')}><Glyph name="close" /></Button>}
      </FieldGroupShell>
      {description ? (
        <Text slot="description" className={cx(styles['description'])}>{description}</Text>
      ) : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      <VisuallyHidden as="div" role="status" aria-live="polite">
        {isLoading ? 'Searching' : ''}
      </VisuallyHidden>
      </>
      )}
    </SearchField>
  );

  return landmark ? <search>{field}</search> : field;
});
