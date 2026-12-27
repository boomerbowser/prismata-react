import type { Metadata } from 'next';
import type { ReactNode } from 'react';
/* Stylesheet order is Prismata's rule: core theme, core materials and the
   fidelity tiers, the library, then the site's own layout. */
import '@prismata/core/theme';
import '@prismata/core/css';
import '@prismata/core/fidelity';
import '@prismata/react/styles.css';
import './site.css';
import './frame.css';
import './page.css';
import './home.css';
import './sections.css';
import { SiteFrame } from './_site/SiteFrame';
import reactPackage from '@prismata/react/package.json';

export const metadata: Metadata = {
  title: { default: 'Prismata React', template: '%s · Prismata React' },
  description: 'The Prismata Design System for React: components, blocks, surfaces and the code that runs.',
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
};

/* Before first paint: if the reader saved an environment, hide the page until
   the client has applied it, so Prismata's defaults never flash (a light page
   before a dark one). The client shows it again once the saved environment is
   in place, and the timeout shows it regardless if scripts fail after this
   one ran. Without scripting nothing is hidden. Keep the key in step with
   STORAGE_KEY in app/_site/env.tsx. */
const PRE_PAINT = `try{if(localStorage.getItem('prismata-docs-env')){var d=document.documentElement;d.setAttribute('data-env-pending','');setTimeout(function(){d.removeAttribute('data-env-pending')},1500)}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
      </head>
      <body>
        <SiteFrame version={(reactPackage as { version: string }).version}>
          {children}
        </SiteFrame>
      </body>
    </html>
  );
}
