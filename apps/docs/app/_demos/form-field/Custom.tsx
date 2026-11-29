'use client';
/* Demo: Form field wiring a control the library does not ship. */
import { FormField } from '@prismata/react';

export default function Custom() {
  return (
    <FormField label="Signature" description="Type your full name to sign." errorMessage="Sign before you submit." isRequired name="signature">
      <input className="pr-input" />
    </FormField>
  );
}
