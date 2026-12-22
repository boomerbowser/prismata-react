/* One of core's own glyphs, drawn as core draws it (IC-1, R-65): on its 24-unit
 * grid with a 2px stroke at every size, in the control's own ink. It is always
 * decoration: the control it sits in carries the name. */
import { glyphs, type GlyphName } from './glyphs.generated.js';
import styles from './Glyph.module.scss';

export type { GlyphName };

export function Glyph({ name }: { name: GlyphName }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles['glyph']}
      data-pr-glyph={name}
      focusable="false"
      aria-hidden="true"
      /* Generated markup from the installed core, never a product's. */
      dangerouslySetInnerHTML={{ __html: glyphs[name] }}
    />
  );
}
