'use client';

/* RichTextSurface and Mentions.
 *
 * Prismata owns the chrome and the product owns the engine. The catalogue states
 * the split: "product: the entire editing engine, serialisation and paste
 * handling". An editor is a document model, a paste pipeline and a
 * serialisation format, and those decisions belong to the application.
 *
 * This ships the toolbar, the frame, the surface and the active-format
 * treatment, and takes whatever editor a product brings: TipTap, Lexical,
 * ProseMirror, or a plain `contenteditable`. The plan's dependency table names
 * `@tiptap/react` as the choice if the library needed an engine. The catalogue
 * does not require one, and a bundled editor would be a large dependency
 * imposed on every consumer for a component most of them will not use.
 *
 * The one accessibility rule the chrome owns is the toolbar's: active
 * formatting is `aria-pressed`. A bold button that looks pressed but announces
 * as an ordinary button leaves a screen reader user unable to tell whether their
 * selection is already bold, and the toolbar exists to show the state of the
 * selection.
 *
 * Since 2 October 2026 the surface also carries Prismata's format vocabulary and
 * its touch behaviour, whatever engine renders into it:
 *
 *   - The document is styled with the shared reading vocabulary (headings,
 *     lists, checklists, quotations, code, and the marks: underline,
 *     strikethrough, insertions, deletions, highlights, keys, sub- and
 *     superscript), so it reads the same while edited as after it is published
 *     through `Prose`. The caret is the primary ink; the selection is a primary
 *     tint that stays distinct from a highlight.
 *   - `toolbar` takes any further controls, such as the block-type menu an
 *     engine binding renders. `@prismata/react/editor` is one such binding.
 *   - On a touch screen the toolbar moves below the text and sticks above the
 *     on-screen keyboard (`useKeyboardInset`), so the formatting a person is
 *     using is in reach of a thumb and never under the keyboard. A phone
 *     keyboard has no Tab or Ctrl+B, so on touch the toolbar is the only way to
 *     indent a list or bold a word.
 *
 * The frame wears Prismata's `.pr-field-shell`: the Resin surround with the Haze
 * well, as the catalogue's `field` surface says. Until that date it painted its
 * own copy of Resin and its own Haze, which drifted from the recipe.
 *
 * `Mentions` follows the same split. Prismata owns the popover, the rows and the
 * inserted token. The product owns the trigger characters, the data and the
 * insertion, because only the document model knows where a mention goes.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { caretIn } from '../../overlays/caret.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { cx } from '../../styles/cx.js';
import { AnimatePresence } from 'motion/react';
import { usePresenceMotion } from '../../motion/ListPresence.js';
import { Toolbar } from '../Toolbar/Toolbar.js';
import { IconButton } from '../IconButton/IconButton.js';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { optionClass } from '../FormField/OptionRow.js';
import { ErrorText } from '../FormField/Message.js';
import styles from './RichTextSurface.module.scss';
import { useDistributedErrors } from '../FormField/useDistributedErrors.js';
import { useKeyboardInset } from './useKeyboardInset.js';
import { useFieldMotion } from '../FormField/useInvalidMotion.js';

export interface FormatAction {
  id: string;
  /** What it does, such as "Bold" or "Bulleted list". The control's accessible name. */
  label: string;
  icon: ReactNode;
  /** Whether the current selection already has this format. Becomes `aria-pressed`. */
  isActive?: boolean;
  isDisabled?: boolean;
  onToggle: () => void;
}

export interface RichTextSurfaceProps {
  /** Draw the field's Resin shell. Off on a panel that is already a frame: the tools stand
   *  on the panel and the text on a raised Haze fill under them. */
  framed?: boolean;
  /** Rendered at the end of the tools' row, outside the toolbar: a save state. */
  toolbarEnd?: ReactNode;
  label: ReactNode;
  /** The formatting controls. Each reports whether the selection already has it. */
  actions?: readonly FormatAction[];
  description?: ReactNode;
  errorMessage?: ReactNode;
  isReadOnly?: boolean;
  isInvalid?: boolean;
  /**
   * The field's name, used only to match a server's errors. Unlike the other
   * fields here this does not submit anything, because this component holds no
   * value: the editor lives in `children` and owns the document, the paste
   * pipeline and the serialisation. Whatever renders there puts a value in the
   * form, through a hidden input of its own or its own submit handling.
   */
  name?: string;
  className?: string;
  /** More toolbar controls after `actions`, such as a block-type menu. */
  toolbar?: ReactNode;
  /**
   * Where the toolbar sits. `auto` puts it above the text on a fine pointer and
   * below it, clear of the on-screen keyboard, on a coarse one.
   */
  toolbarPlacement?: 'auto' | 'top' | 'bottom';
  /** Class for the editable surface, for an engine that needs its own hook. */
  surfaceClassName?: string;
  /**
   * The editor. Whatever renders here owns the document, the paste pipeline and
   * the serialisation. Prismata renders only the frame around it.
   */
  children: ReactNode;
}

export function RichTextSurface({
  label, actions = [], description, errorMessage, isReadOnly = false,
  isInvalid, name, className, toolbar, toolbarPlacement = 'auto', surfaceClassName, framed = true, toolbarEnd, children,
}: RichTextSurfaceProps): React.JSX.Element {
  const labelId = useId();
  const validation = useDistributedErrors(name, errorMessage, isInvalid);
  const invalid = validation.isInvalid;
  /* The keyboard inset is read only while the editor has focus, which is the
     only time a keyboard can be open for it. */
  const [focused, setFocused] = useState(false);
  const keyboard = useKeyboardInset(focused);
  /* `field-focus` when focus arrives from outside the field, and the validity
     recipes when it changes, as every other Prismata field plays them. Moving
     between the toolbar and the text is not arriving, so it plays nothing. */
  const [scope, play] = useFieldMotion(invalid);
  const hasToolbar = actions.length > 0 || toolbar !== undefined;

  return (
    <div className={cx(styles['field'], className)}>
      <span id={labelId} className={cx(styles['label'])}>{label}</span>
      <div
        ref={scope as never}
        className={cx(styles['frame'], framed ? 'pr-field-shell' : styles['open'])}
        data-toolbar={toolbarPlacement}
        style={{ '--pr-keyboard-inset': `${keyboard}px` } as CSSProperties}
        onFocus={(event) => {
          setFocused(true);
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) play('field-focus');
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
        }}
        {...(invalid ? { 'data-invalid': true, 'data-prismata-signal': 'danger' } : {})}
      >
        {hasToolbar ? (
          <Toolbar aria-label={`Formatting for ${typeof label === 'string' ? label : 'the editor'}`} className={cx(framed ? 'pr-editor-toolbar' : undefined, { bottom: 'below', top: 'above', auto: undefined }[toolbarPlacement], styles['toolbar'])}>
            {actions.map((action) => (
              /* aria-pressed, not a class. A bold button that looks pressed but
                 announces as an ordinary button leaves a reader unable to tell
                 whether their selection is already bold. */
              <IconButton variant={framed ? 'bare' : 'neutral'}
                key={action.id}
                label={action.label}
                icon={action.icon}
                /* Passed only when the product has decided. `isSelected={false}`
                   makes the selection controlled, so an action that does not
                   report its own state would be frozen off and could not
                   toggle. */
                {...(action.isActive !== undefined ? { isSelected: action.isActive } : {})}
                {...(action.isDisabled !== undefined ? { isDisabled: action.isDisabled } : {})}
                onPress={action.onToggle}
              />
            ))}
            {toolbar}
          </Toolbar>
        ) : null}
        {toolbarEnd ? <div className={cx(styles['end'])}>{toolbarEnd}</div> : null}
        {/* The document scrolls in core's drawn scroll area. */}
        <DrawnScroll maxBlockSize="50vh" className={cx(styles['scroll'], framed ? undefined : cx('pr-haze raised', styles['fill']))}>
          {(viewport) => (
            <div
              className={cx(viewport.className, 'pr-editor', styles['surface'], surfaceClassName)}
              /* `readonly` is what core's rule reads. `aria-readonly` belongs to the
                 textbox inside, and is not allowed on an element with no role. */
              {...(isReadOnly ? { 'data-readonly': true, readOnly: true } : {})}
            >
              {children}
            </div>
          )}
        </DrawnScroll>
      </div>
      {description ? <span className={cx(styles['description'])}>{description}</span> : null}
      {validation.message ? <ErrorText role="alert">{validation.message}</ErrorText> : null}
    </div>
  );
}

export interface MentionOption {
  value: string;
  label: string;
  description?: ReactNode;
}

export interface MentionsProps {
  /** The text surface the popover attaches to. */
  children: ReactNode;
  /** Whether the trigger character has been typed and a list is being offered. */
  isOpen: boolean;
  /** What matches what has been typed since the trigger. */
  options: readonly MentionOption[];
  /** Which row is highlighted. Announced through the surface's own semantics. */
  highlightedValue?: string;
  /** Called when a row is chosen. Insertion is the product's, because only it knows the document. */
  onSelect: (option: MentionOption) => void;
  isLoading?: boolean;
  emptyMessage?: ReactNode;
  /** Names the list of suggestions. A listbox with no name is announced as a
   *  list of nothing in particular. */
  label?: string;
  className?: string;
}

export function Mentions({
  children, isOpen, options, highlightedValue, onSelect,
  isLoading = false, emptyMessage = 'No matches', label = 'Suggestions', className,
}: MentionsProps): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} className={cx(styles['mentions'], className)}>
      {children}
      {/* The suggestions arrive with `menu-in` and leave with `menu-out`. */}
      <AnimatePresence initial={false}>
        {isOpen ? (
          <Suggestions key="suggestions" root={root}>
            {isLoading ? (
              <div role="status" aria-live="polite" className={cx(styles['state'])}>Searching</div>
            ) : options.length === 0 ? (
              <div className={cx(styles['state'])}>{emptyMessage}</div>
            ) : (
              /* The text surface points at this listbox and focus does not move
                 into it, because typing must continue while the list is open.
                 The combobox follows the same rule. */
              <DrawnScroll maxBlockSize="30vh">
              {(viewport) => (
              <ul role="listbox" aria-label={label} className={cx(viewport.className, styles['list'])}>
                {options.map((option) => (
                  <li
                    key={option.value}
                    id={`mention-${option.value}`}
                    role="option"
                    aria-selected={option.value === highlightedValue}
                    className={optionClass(styles['option'], { isFocused: option.value === highlightedValue, isHovered: false })}
                    {...(option.value === highlightedValue ? { 'data-focused': true } : {})}
                    onMouseDown={(event) => { event.preventDefault(); onSelect(option); }}
                  >
                    {option.label}
                  </li>
                ))}
              </ul>
              )}
              </DrawnScroll>
            )}
          </Suggestions>
        ) : null}
      </AnimatePresence>
      {/* The catalogue asks for the inserted value to be announced, because a
          token appearing in a document is otherwise silent. */}
      <VisuallyHidden as="div" role="status" aria-live="polite">
        {isOpen && options.length > 0 ? `${options.length} matches` : ''}
      </VisuallyHidden>
    </div>
  );
}

/* Under the caret, where the name is being typed (d133l1), and over what is below. It keeps
   the place along the line it opened at, so it doesn't walk with every letter, and follows
   the caret to another line. With no caret in the text it stands under the whole of it. */
function Suggestions({ root, children }: { root: RefObject<HTMLElement | null>; children: ReactNode }): React.JSX.Element {
  const presence = usePresenceMotion('menu-in', 'menu-out');
  const own = useRef<HTMLDivElement | null>(null);
  const merged = useMemo(() => mergeRefs(own, presence as never), [presence]);
  const along = useRef<number | null>(null);
  useLayoutEffect(() => {
    const list = own.current;
    const caret = root.current ? caretIn(root.current) : null;
    if (!list || !root.current || !caret) return;
    const box = root.current.getBoundingClientRect();
    /* Out of the flow first: in it, the list is as wide as the text. */
    list.style.position = 'absolute';
    along.current ??= Math.max(0, Math.min(caret.x - box.left, box.width - list.offsetWidth));
    Object.assign(list.style, { left: `${along.current}px`, top: `${caret.bottom - box.top}px` });
  });
  return <div ref={merged as never} className={cx(styles['popover'], 'pr-frost')}>{children}</div>;
}
