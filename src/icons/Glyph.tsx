/* One of core's own glyphs, drawn as core draws it (IC-1, R-65): on its 24-unit
 * grid with a 2px stroke at every size, in the control's own ink. It is always
 * decoration: the control it sits in carries the name. */
import { glyphs, type GlyphName } from './glyphs.generated.js';
import styles from './Glyph.module.scss';

export type { GlyphName };

/** `size` is the glyph's box in px: 24 by default, the action icon's. A menu's
 *  18pt check is drawn in a 27px box (18 × 1.5, R-65), and its box is its
 *  floor (R-67), so it carries no negative margin of its own. */
export function Glyph({ name, size }: { name: GlyphName; size?: number }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles['glyph']}
      data-pr-glyph={name}
      {...(size === undefined ? {} : { style: { inlineSize: size, blockSize: size, margin: 0 } })}
      focusable="false"
      aria-hidden="true"
      /* Generated markup from the installed core, never a product's. */
      dangerouslySetInnerHTML={{ __html: glyphs[name] }}
    />
  );
}
