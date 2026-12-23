/* Which way a figure went, as the board draws it (build.js trendGlyph): the upload
 * arrow, the same turned over, or a minus. The words beside it say it too. */
import { Glyph } from '../icons/Glyph.js';

export function TrendGlyph({ direction, size }: { direction: 'up' | 'down' | 'flat'; size: number }): React.JSX.Element {
  if (direction === 'flat') return <Glyph name="minus" size={size} />;
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', ...(direction === 'down' ? { rotate: '180deg' } : {}) }}>
      <Glyph name="upload" size={size} />
    </span>
  );
}
