'use client';

/* The client root: the reader's environment, the environment sidebar's state,
 * client-side routing for React Aria links, and the shell. Its props are
 * written into every exported page, so only small values belong here. */
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { RouterProvider } from '@prismata/react';
import { EnvScope, SiteEnvProvider, useSiteEnv } from './env';
import { EnvPanelProvider } from './EnvPanel';
import { Shell, usePath } from './Shell';

function Scoped({ children, bare, ...shell }: {
  children: ReactNode; bare: boolean; version: string; componentPages: number;
}) {
  const { env } = useSiteEnv();
  return (
    <EnvScope env={env} className="site-root">
      {bare ? children : <Shell {...shell}>{children}</Shell>}
    </EnvScope>
  );
}

export function SiteFrame(props: { children: ReactNode; version: string; componentPages: number }) {
  const router = useRouter();
  const path = usePath();
  /* A block's preview frame (/frame/blocks/…) is the block alone. */
  const bare = path.startsWith('/frame/');
  return (
    <RouterProvider navigate={(href) => router.push(String(href))}>
      <SiteEnvProvider>
        <EnvPanelProvider>
          <Scoped bare={bare} {...props} />
        </EnvPanelProvider>
      </SiteEnvProvider>
    </RouterProvider>
  );
}
