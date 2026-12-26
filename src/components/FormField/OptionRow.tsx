import type { ReactNode } from 'react';
import { cx } from '../../styles/cx.js';
import { Glyph } from '../../icons/Glyph.js';

/** The class of an option row: Haze under the row that is highlighted or hovered. */
export function optionClass(base: string | undefined, { isFocused, isHovered }: { isFocused: boolean; isHovered: boolean }): string {
  return cx(base, isFocused || isHovered ? 'pr-haze' : undefined);
}

/** The words of an option and, when it picks, a check at its end. */
export function OptionContent({ children, isSelected, checkClassName }: {
  children: ReactNode;
  isSelected: boolean;
  checkClassName: string | undefined;
}): React.JSX.Element {
  return (
    <>
      {children}
      {isSelected ? <span className={checkClassName} aria-hidden="true"><Glyph name="check" size={20} /></span> : null}
    </>
  );
}
