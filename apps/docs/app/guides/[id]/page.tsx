/* A guide the plan names but nobody has written. It says so, and says what it
   will hold, instead of pretending. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { notFound } from 'next/navigation';
import { Prose } from '@prismata/react';
import { GUIDES } from '../../../lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.filter((g) => !g.built).map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const g = GUIDES.find((x) => x.id === id);
  return g ? { title: g.label } : {};
}

export default async function PlannedGuide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = GUIDES.find((x) => x.id === id);
  if (!g || g.built) notFound();
  return (
    <article className="page">
      <h1 className="page-title">{g.label}</h1>
      <Prose>
        <p>This guide is planned and not yet written. It will cover:</p>
        <ul>{g.holds.map((h) => <li key={h}>{h}</li>)}</ul>
      </Prose>
      <div className="planned-note pr-haze">
        <p className="flush-top">In the meantime, the <NextLink href="/guides/motion">Motion guide</NextLink> shows how a finished guide is laid out, and every component page carries its own accessibility notes.</p>
      </div>
    </article>
  );
}
