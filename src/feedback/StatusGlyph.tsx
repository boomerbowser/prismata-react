/* A status's symbol, drawn with core's own glyph inside the symbol well
 * (build.js sigGlyph): attention is the plain exclamation mark. Decoration: the words say the status. */
import { Glyph, type GlyphName } from '../icons/Glyph.js';
import type { FeedbackStatus } from './status.js';

const NAME: Record<FeedbackStatus, GlyphName> = {
  success: 'check',
  attention: 'alert',
  danger: 'close',
  info: 'info',
};

export function StatusGlyph({ status, size = 20 }: { status: FeedbackStatus; size?: number }): React.JSX.Element {
  return <Glyph name={NAME[status]} size={size} />;
}
