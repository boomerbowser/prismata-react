'use client';
/* Demo: Spoiler for long text. */
import { Spoiler, Text } from '@prismata/react';

export default function Release() {
  return (
    <Spoiler maxHeight="5em">
      <Text>
        This release brings the documentation site, five guides and a page for every component. The props tables
        are generated from the source, the demos are the code that runs, and every page follows the environment
        you set. Under the hood, the site now loads only the demos a page shows. Fields bind their labels in every
        case, including a native select without an id.
      </Text>
    </Spoiler>
  );
}
