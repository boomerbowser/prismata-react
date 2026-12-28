import { useEffect, useRef, useState, type RefObject } from 'react';
import { useMotion } from '@prismata/react';

/* A panel the site opens and closes: the menu and the theme. It arrives and
 * leaves on Prismata's `menu-in` and `menu-out`, so it stays rendered until the
 * second has played (under reduced motion that is at once). Focus moves to it as
 * it opens and goes back where it was when it closes, unless the reader has
 * already moved on. The panel takes focus itself, not its first control, so
 * nothing in it looks chosen. `fallback` is the id of the control to return to
 * when the one that opened it has gone, as the menu's own Theme button has. */
export function useSheet(open: boolean, fallback = 'menu-button'): { rendered: boolean; ref: RefObject<HTMLElement | null> } {
  const [scope, play] = useMotion();
  const [rendered, setRendered] = useState(open);
  const opener = useRef<HTMLElement | null>(null);
  const ref = scope as unknown as RefObject<HTMLElement | null>;

  useEffect(() => { if (open) setRendered(true); }, [open]);

  useEffect(() => {
    if (!rendered) return undefined;
    const panel = ref.current;
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      panel?.focus({ preventScroll: true });
      void play('menu-in');
      return undefined;
    }
    const held = !document.activeElement || document.activeElement === document.body || panel?.contains(document.activeElement);
    const back = opener.current?.isConnected && opener.current !== document.body ? opener.current : document.getElementById(fallback);
    if (held) back?.focus({ preventScroll: true });
    let live = true;
    void play('menu-out').then(() => { if (live) setRendered(false); });
    return () => { live = false; };
  }, [open, rendered, play, ref, fallback]);

  return { rendered, ref };
}
