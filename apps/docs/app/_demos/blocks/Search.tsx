'use client';
/* Demo: SearchBlock with suggestions and results. */
import { useState } from 'react';
import { SearchBlock } from '@prismata/react/blocks';

const all = ['Button', 'Button group', 'Breadcrumbs', 'Badge', 'Banner', 'Bar chart'];

export default function Search() {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const results = searched ? all.filter((t) => t.toLowerCase().includes(searched.toLowerCase())) : null;
  return (
    <SearchBlock
      label="Search components"
      query={query}
      onQueryChange={setQuery}
      recent={['Dialog', 'Tabs']}
      suggestions={query ? all.filter((t) => t.toLowerCase().startsWith(query.toLowerCase())).map((t) => ({ id: t, label: t })) : []}
      onSearch={setSearched}
      searchedFor={searched}
      results={results ? results.map((t) => ({ id: t, title: t, href: `#${t}` })) : null}
      state={results && results.length === 0 ? 'empty' : 'at-rest'}
    />
  );
}
