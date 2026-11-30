'use client';

/* The height a preview frame needs to show its page without scrolling it.
 *
 * A frame of fixed height around a taller page is a scroller inside the
 * page's own scroller. On a phone, where the frame fills the screen, a swipe
 * moves the page inside the frame first, and the reader has to find the end of
 * it before the documentation moves again. A block at phone width is often
 * twice its desktop height, so this was the usual case, not the rare one.
 *
 * The frame is same-origin, so its document can be measured. The frame grows
 * to the page's height, up to a cap; a page taller than the cap keeps the
 * height it was given and scrolls inside the frame, because a 4000px frame
 * would bury what follows it. Only a
 * page that marks its content is measured. A whole-screen demo (an app shell)
 * fills whatever viewport it is given, so it has no height of its own to
 * report and keeps the height it was given.
 *
 * `reset` is anything that changes the page's layout from outside, such as
 * the chosen width: the measurement starts again from zero, because a document
 * never reports less than its viewport and so could not shrink otherwise. */
import { useEffect, useRef, useState } from 'react';

export function useFrameHeight(reset: unknown, cap = 1200) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [need, setNeed] = useState(0);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    setNeed(0);
    let observer: ResizeObserver | undefined;
    let raf = 0;
    const measure = () => {
      try {
        const doc = el.contentDocument;
        if (!doc?.body) return;
        /* The content's own extent, not the document's: the document and the
           wrapper that fills it are never shorter than the frame, so neither
           can say the frame is too tall. The frame's page marks its content
           with `data-frame-content`; the space around it is the wrapper's
           padding, taken from where the content starts. */
        const marked = doc.querySelector('[data-frame-content]');
        if (!marked) return;
        const box = marked.getBoundingClientRect();
        const top = box.top + doc.defaultView!.scrollY;
        const content = Math.ceil(top + box.height + top);
        /* Past the cap the frame keeps the height it was given and the page
           scrolls inside it, as a viewport would. Growing to the cap instead
           would leave a very tall frame that still scrolled by the last few
           pixels. */
        setNeed((previous) => { const next = content > cap ? 0 : content; return Math.abs(next - previous) > 1 ? next : previous; });
      } catch { /* A frame that navigated away from this origin is left alone. */ }
    };
    const attach = () => {
      observer?.disconnect();
      try {
        const body = el.contentDocument?.body;
        if (!body) return;
        observer = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); });
        observer.observe(body);
        const marked = el.contentDocument?.querySelector('[data-frame-content]');
        if (marked) observer.observe(marked);
      } catch { /* as above */ }
      measure();
    };
    el.addEventListener('load', attach);
    if (el.contentDocument?.readyState === 'complete') attach();
    return () => { el.removeEventListener('load', attach); observer?.disconnect(); cancelAnimationFrame(raf); };
  }, [reset, cap]);

  return [frame, need] as const;
}
