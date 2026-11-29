/* A component demo, loaded on the server from app/_docs/demos.generated.ts so
   each page bundles only the demos it shows. Every demo is a client component
   ('use client'), so this renders it and hydrates it in the browser. */
import { DEMO_LOADERS } from './demos.generated';

export async function ServerDemo({ file }: { file: string }) {
  const load = DEMO_LOADERS[file];
  if (!load) throw new Error(`No demo at app/_demos/${file}`);
  const { default: D } = await load();
  return <D />;
}
