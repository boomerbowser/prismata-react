/* A component demo by file name. Every demo is a client component, split into
   its own chunk by app/_docs/demos.generated.tsx, so a page downloads only the
   demos it shows. It is still rendered on the server: the exported HTML holds
   the demo, and the browser hydrates it when its chunk arrives. */
import { ClientDemo } from './demos.generated';

export function ServerDemo({ file }: { file: string }) {
  return <ClientDemo file={file} />;
}
