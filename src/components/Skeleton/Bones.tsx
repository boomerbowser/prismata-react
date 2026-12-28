/* Lines standing where the words will be, in a fill that already has its place (build.js
 * boneRows). `Skeleton` is the component; this is the drawing, for a block that says that
 * it is loading in its own way. */
import type { CSSProperties } from 'react';
import { cx } from '../../styles/cx.js';
import { SkeletonBox } from './Skeleton.js';
import styles from './Bones.module.scss';

/** Each row is its height in px and its share of the width. */
export function Bones({ rows }: { rows: readonly (readonly [height: number, share: number])[] }): React.JSX.Element {
  return (
    <div aria-hidden="true" className={cx('pr-skeleton', styles['bones'])}>
      {rows.map(([height, share], at) => (
        <SkeletonBox key={at} className={cx('pr-skeleton-item')} style={{ blockSize: height, inlineSize: `${share * 100}%`, borderRadius: Math.min(height / 2, 14) } as CSSProperties} />
      ))}
    </div>
  );
}
