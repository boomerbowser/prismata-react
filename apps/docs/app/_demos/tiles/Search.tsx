'use client';
/* The Blocks index's picture of SearchBlock, with results. */
import { SearchBlock } from '@prismata/react/blocks';

const nothing = () => {};

export default function Search() {
  return (
    <SearchBlock
      label="Search components" query="but" onQueryChange={nothing} onSearch={nothing} searchedFor="but"
      results={['Button', 'Button group', 'Split button'].map((t) => ({ id: t, title: t, href: `#${t}` }))}
    />
  );
}
