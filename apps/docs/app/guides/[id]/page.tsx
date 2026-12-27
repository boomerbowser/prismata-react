/* Every guide but Motion, which has its own route because it is interactive. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
  const written = WRITTEN_GUIDES[id];
  if (!g || !written) notFound();
  const Body = written.render;
  return (
    <article className="page guide">
      <h1 className="page-title">{g.label}</h1>
      <Body />
    </article>
  );
}
