/* Where the caret is, for a list that opens under what is being typed (d133l1).
 *
 * An editable region says so through the selection. A text area or an input says nothing,
 * so its text up to the caret is laid out again in a hidden copy of the same width and
 * type, and the end of that is measured. */

export interface CaretPlace { x: number; top: number; bottom: number }

const COPIED = [
  'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle',
  'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant', 'fontStretch', 'lineHeight',
  'letterSpacing', 'wordSpacing', 'textIndent', 'textTransform', 'textAlign', 'tabSize', 'direction',
] as const;

/** The caret inside `root`, in the window's own coordinates, or null when it isn't there. */
export function caretIn(root: HTMLElement): CaretPlace | null {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !root.contains(active)) return null;
  if (active instanceof HTMLTextAreaElement || active instanceof HTMLInputElement) return caretInField(active);
  const selection = document.getSelection();
  if (!selection || selection.rangeCount === 0 || !root.contains(selection.focusNode)) return null;
  const range = selection.getRangeAt(0).cloneRange();
  range.collapse(false);
  const box = range.getClientRects()[0];
  if (box) return { x: box.left, top: box.top, bottom: box.bottom };
  /* An empty line has no text to measure, and its element is where the caret stands. */
  const node = range.startContainer;
  const line = (node instanceof Element ? node : node.parentElement)?.getBoundingClientRect();
  return line ? { x: line.left, top: line.top, bottom: line.bottom } : null;
}

function caretInField(field: HTMLTextAreaElement | HTMLInputElement): CaretPlace | null {
  const at = field.selectionEnd;
  if (at === null) return null;
  const style = getComputedStyle(field);
  const copy = document.createElement('div');
  for (const name of COPIED) copy.style[name] = style[name];
  Object.assign(copy.style, {
    position: 'absolute', visibility: 'hidden', insetBlockStart: '0', insetInlineStart: '0', blockSize: 'auto',
    overflowWrap: 'break-word', whiteSpace: field instanceof HTMLTextAreaElement ? 'pre-wrap' : 'pre',
  });
  copy.textContent = field.value.slice(0, at);
  const mark = document.createElement('span');
  mark.textContent = '\u200b';
  copy.append(mark);
  document.body.append(copy);
  const inside = mark.getBoundingClientRect(), whole = copy.getBoundingClientRect(), box = field.getBoundingClientRect();
  copy.remove();
  const top = box.top + inside.top - whole.top - field.scrollTop;
  return { x: box.left + inside.left - whole.left - field.scrollLeft, top, bottom: top + inside.height };
}
