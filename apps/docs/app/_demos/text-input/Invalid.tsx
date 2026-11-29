'use client';
/* Demo: Text input that validates as you leave it. */
import { useState } from 'react';
import { TextInput } from '@prismata/react';

export default function Invalid() {
  const [value, setValue] = useState('meridian');
  const invalid = !value.includes('@');
  return (
    <TextInput
      label="Email"
      type="email"
      value={value}
      onChange={setValue}
      isRequired
      errorMessage={invalid ? 'Enter an email address, such as name@meridian.example.' : undefined}
    />
  );
}
