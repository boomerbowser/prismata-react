/* Icons from Prismata's own set, inlined at build time by
   scripts/build-assets.mjs. Decorative unless given a label. */
import { ICONS } from '../../lib/icons.generated';

export function Icon({ name, size = 18, label, className }: { name: string; size?: number; label?: string; className?: string }) {
  const svg = ICONS[name];
  if (!svg) throw new Error(`Icon "${name}" is not inlined; add it to scripts/build-assets.mjs`);
  return (
    <span
      className={['icon', className].filter(Boolean).join(' ')}
      style={{ inlineSize: size, blockSize: size }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', `<svg width="${size}" height="${size}" `) }}
    />
  );
}
