/* One line of code on the canvas, with its copy button: the baseline's code
 * block. */
import { CopyButton } from '@prismata/react';
import { highlight } from './highlight';

/* A shell command's own word is quieter than what it installs. */
const words = (line: string) => (line.startsWith('npm install ') ? <><span className="tk-k">npm install</span>{line.slice(11)}</> : highlight(line));

export function Command({ line, copies }: { line: string; copies: string }) {
  return (
    <div className="command">
      <code tabIndex={0}>{words(line)}</code>
      <CopyButton value={line} label={copies} iconOnly iconSize={16} />
    </div>
  );
}
