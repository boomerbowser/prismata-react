'use client';
/* Demo: StorefrontBlock: a print shop. */
import { useState } from 'react';
import { Checkbox, CheckboxGroup, Image } from '@prismata/react';
import { StorefrontBlock } from '@prismata/react/blocks';

const prints = [['lighthouse', 'Lighthouse'], ['pier', 'Pier'], ['bay', 'Bay'], ['headland', 'Headland'], ['moored-boat', 'Moored boat'], ['hill-town', 'Hill town']];

export default function Storefront() {
  const [sort, setSort] = useState<string>('new');
  return (
    <StorefrontBlock
      title="Coastal prints"
      resultCount={prints.length}
      filters={<CheckboxGroup label="Size"><Checkbox value="a4">A4</Checkbox><Checkbox value="a3">A3</Checkbox></CheckboxGroup>}
      sort={{ selectedKey: sort, onSelectionChange: (k) => setSort(String(k)), options: [{ value: 'new', label: 'Newest' }, { value: 'price', label: 'Price, low to high' }] }}
      products={prints.map(([f, name]) => ({
        id: f, name: `${name} print`, href: `#${f}`, price: { amount: 45, currency: 'EUR' },
        media: <Image src={`/demo/${f}.jpg`} alt="" ratio={4 / 3} />,
      }))}
    />
  );
}
