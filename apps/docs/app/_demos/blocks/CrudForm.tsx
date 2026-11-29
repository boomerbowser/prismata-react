'use client';
/* Demo: CrudFormBlock with sections. */
import { useState } from 'react';
import { Select, TextArea, TextInput } from '@prismata/react';
import { CrudFormBlock } from '@prismata/react/blocks';

export default function CrudForm() {
  const [state, setState] = useState<'at-rest' | 'submitting' | 'saved'>('at-rest');
  return (
    <CrudFormBlock
      title="New customer"
      state={state}
      onSubmit={() => { setState('submitting'); setTimeout(() => setState('saved'), 700); }}
      onCancel={() => setState('at-rest')}
      sections={[
        { id: 'who', title: 'Customer', description: 'Who the account belongs to.', children: (
          <>
            <TextInput label="Company" name="company" isRequired />
            <TextInput label="Billing email" name="email" type="email" isRequired />
          </>
        ) },
        { id: 'plan', title: 'Plan', children: (
          <>
            <Select label="Plan" name="plan" options={[{ value: 'team', label: 'Team' }, { value: 'business', label: 'Business' }]} />
            <TextArea label="Notes" name="notes" />
          </>
        ) },
      ]}
    />
  );
}
