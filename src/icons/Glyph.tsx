/* One of core's own glyphs, drawn as core draws it (IC-1, R-65): on its 24-unit
 * grid with a 2px stroke at every size, in the control's own ink. It is always
 * decoration: the control it sits in carries the name. */
import { glyphs, type GlyphName } from './glyphs.generated.js';
import styles from './Glyph.module.scss';

export type { GlyphName };

/** `size` is the box in px the 24-unit drawing fills: 24 by default, the action icon's.
 *  It is the size the board gives (`drawIcon`'s), because core's drawings already carry
 *  the 1.5 of R-65. Where the board also lays the icon out in 1.5 times that box (its
 *  IBOX, R-67), `room` keeps the difference as space around it. */
export function Glyph({ name, size, room = false }: { name: GlyphName; size?: number; room?: boolean }): React.JSX.Element {
  const small = `${name}-16`;
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles['glyph']}
      data-pr-glyph={name}
      {...(size === undefined ? {} : { style: { inlineSize: size, blockSize: size, margin: room ? size / 4 : 0 } })}
      focusable="false"
      aria-hidden="true"
      /* Generated markup from the installed core, never a product's. */
      dangerouslySetInnerHTML={{ __html: glyphs[size !== undefined && size <= 16 && small in glyphs ? small as keyof typeof glyphs : name] }}
    />
  );
}
