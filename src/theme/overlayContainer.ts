/* Where a scope's overlays go: the themed sibling of the scope that
 * `PrismataProvider` appends to `body`. React Aria's own overlays reach it
 * through its portal provider; `Portal`, which portals without React Aria,
 * reads it here. `undefined` means there is no provider above, `null` that the
 * container has not been made yet (it is made in an effect). */
import { createContext } from 'react';

export const OverlayContainerContext = createContext<HTMLElement | null | undefined>(undefined);
