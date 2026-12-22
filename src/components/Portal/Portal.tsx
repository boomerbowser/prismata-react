'use client';

/* Portal: render content outside its layout parent, without leaving its tree.
 *
 * Every overlay in this library already portals. React Aria puts popovers,
 * menus, tooltips and dialogs on a container under `body` so that no ancestor's
 * `overflow`, `transform` or stacking context can clip or reposition them. This
 * component is for a product's own content that needs the same escape, such as
 * a floating toolbar, a banner that must outrank an ancestor's `transform`, or
 * a third-party widget that insists on measuring against the viewport. Without
 * it the product would write `createPortal(node, document.body)` by hand.
 *
 * Writing it by hand has two hazards, which is why this is a component and not
 * a documentation note.
 *
 * The material context has to survive. `SurfaceProvider` makes "Resin never
 * contains Resin" enforceable, and it works because React context follows the
 * element tree rather than the document. Content portalled with `createPortal`
 * keeps its context only if it is rendered inside the tree. A product that
 * portals by rendering into a detached root loses the context silently and gets
 * Resin inside Resin with no error. This component portals inside the tree.
 *
 * The theme has to survive too, and it does not follow the element tree: it is
 * custom properties, which follow the document. `body` is outside every scope, so
 * content put there drew in Prism light whatever the product's palette and mode.
 * The default is therefore the scope's own overlay container, the themed sibling
 * `PrismataProvider` appends to `body` for every overlay, and `body` itself only
 * where there is no provider.
 *
 * `document` does not exist while rendering on the server. `createPortal`
 * called during SSR throws, so the container is resolved in an effect and
 * nothing is rendered on the first client pass either. That keeps the server
 * and client markup identical and avoids a hydration mismatch. It costs one
 * frame, and without it the component could not be used in the Next.js app
 * this library is gated against.
 */
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { OverlayContainerContext } from '../../theme/overlayContainer.js';

export interface PortalProps {
  children: ReactNode;
  /**
   * Where to put it. A DOM element, or a function returning one so the lookup
   * happens on the client. Defaults to the theme's overlay container, a child of
   * `body`, or to `body` where there is no `PrismataProvider`.
   *
   * Prefer the default. A container inside the page can itself be inside the
   * `transform` or `overflow` the content is trying to escape, and then the
   * content is still clipped or repositioned by it.
   */
  container?: Element | (() => Element | null) | null;
  /**
   * Render nothing at all. Present so a caller can keep the component mounted
   * across a state change rather than unmounting and remounting it, which would
   * discard the subtree's state.
   */
  isDisabled?: boolean;
}

export function Portal({ children, container, isDisabled = false }: PortalProps): React.JSX.Element | null {
  const [target, setTarget] = useState<Element | null>(null);
  const themed = useContext(OverlayContainerContext);

  useEffect(() => {
    if (isDisabled) { setTarget(null); return; }
    const resolved = typeof container === 'function' ? container() : container;
    /* `null` is a provider whose container is not made yet: wait for it. */
    setTarget(resolved ?? (themed === undefined ? document.body : themed));
  }, [container, isDisabled, themed]);

  if (isDisabled || !target) return null;
  return createPortal(children, target);
}
