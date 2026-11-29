/* Every guide but Motion, which has its own route because it is interactive.
   A guide listed in lib/site.ts but not yet written renders an honest outline
   of what it will hold. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { Prose } from '@prismata/react';
import { GUIDES } from '../../../lib/site';
import { WRITTEN_GUIDES } from '../../_guides/guides';

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.filter((g) => g.id !== 'motion').map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const g = GUIDES.find((x) => x.id === id);
  return g ? { title: g.label, ...(WRITTEN_GUIDES[id] ? { description: WRITTEN_GUIDES[id].description } : {}) } : {};
}

export default async function Guide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = GUIDES.find((x) => x.id === id);
  if (!g || g.id === 'motion') notFound();
  const written = g.built ? WRITTEN_GUIDES[id] : undefined;
  if (written) {
    const Body = written.render;
    return (
      <article className="page">
        <h1 className="page-title">{g.label}</h1>
        <Body />
      </article>
    );
  }
  return (
    <article className="page">
      <h1 className="page-title">{g.label}</h1>
      <Prose>
        <p>This guide is planned and not yet written. It will cover:</p>
        <ul>{g.holds.map((h) => <li key={h}>{h}</li>)}</ul>
      </Prose>
      <div className="planned-note pr-haze">
        <p className="flush-top">In the meantime, every component page carries its own accessibility notes.</p>
      </div>
    </article>
  );
}
