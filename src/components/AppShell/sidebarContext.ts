import { createContext, useContext } from 'react';

/** What a navigation component needs to know when it stands in a shell's sidebar:
 *  that the Frost is the sidebar's, and whether there is room for words. */
export interface ShellSidebar { readonly isCollapsed: boolean }

export const ShellSidebarContext = createContext<ShellSidebar | null>(null);

export const useShellSidebar = (): ShellSidebar | null => useContext(ShellSidebarContext);
