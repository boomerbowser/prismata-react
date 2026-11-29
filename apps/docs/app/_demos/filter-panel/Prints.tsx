'use client';
/* Demo: Filter panel with applied filters. */
import { useState } from 'react';
import { Checkbox, CheckboxGroup, FilterPanel } from '@prismata/react';

export default function Prints() {
  const [applied, setApplied] = useState([{ id: 'a3', label: 'A3' }, { id: 'oak', label: 'Oak frame' }]);
  return (
    <FilterPanel applied={applied} resultCount={24} onRemove={(id) => setApplied(applied.filter((f) => f.id !== id))} onClearAll={() => setApplied([])}>
      <CheckboxGroup label="Size" defaultValue={['a3']}>
        <Checkbox value="a4">A4</Checkbox><Checkbox value="a3">A3</Checkbox><Checkbox value="a2">A2</Checkbox>
      </CheckboxGroup>
    </FilterPanel>
  );
}
