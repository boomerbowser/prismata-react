/* One whole-screen demo alone, for the iframes of FramedDemo. The shell is
   left out for /frame/ paths, and these pages are not in the navigation or
   search, and ask not to be indexed. Only demos an authored page marks as
   framed get a route. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DOCS } from '../../../../_docs/pages.generated';
import { ServerDemo } from '../../../../_docs/ServerDemo';
import { FrameEnv } from '../../../../_docs/FrameEnv';

export const metadata: Metadata = { title: 'Demo preview', robots: { index: false, follow: false } };

const framed = () => Object.values(DOCS).flatMap((d) => d.examples.filter((e) => e.frame));

export const dynamicParams = false;
export function generateStaticParams() {
  return framed().map((e) => { const [dir, name] = e.file.replace(/\.tsx$/, '').split('/'); return { dir: dir!, name: name! }; });
}

export default async function Frame({ params }: { params: Promise<{ dir: string; name: string }> }) {
  const { dir, name } = await params;
  const example = framed().find((e) => e.file === `${dir}/${name}.tsx`);
  if (!example) notFound();
  return <FrameEnv title={example.title} wrapMain={!example.ownsMain}><ServerDemo file={example.file} /></FrameEnv>;
}
