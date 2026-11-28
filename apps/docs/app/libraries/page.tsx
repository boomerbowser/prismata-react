/* This page was /libraries while it was called "Component libraries", then
   "Sister libraries". It is Platforms now. A static export cannot redirect on
   the server, so the old address refreshes to the new one at once, names it
   as canonical, and links to it for anyone whose browser does not refresh. */
import type { Metadata } from 'next';
import NextLink from 'next/link';

export const metadata: Metadata = {
  title: 'Platforms',
  alternates: { canonical: '/platforms/' },
  robots: { index: false, follow: true },
};

export default function MovedToPlatforms() {
  return (
    <article className="page">
      {/* React hoists this into the head. */}
      <meta httpEquiv="refresh" content="0; url=/platforms/" />
      <h1 className="page-title">This page is now Platforms</h1>
      <p className="lead">Prismata’s component libraries for each platform are listed on <NextLink href="/platforms">Platforms</NextLink>.</p>
    </article>
  );
}
