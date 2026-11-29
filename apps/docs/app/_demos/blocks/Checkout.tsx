'use client';
/* Demo: CheckoutBlock, a working three-step checkout. */
import { useState } from 'react';
import { Text, type AddressDescriptor, type AddressValue } from '@prismata/react';
import { CheckoutBlock, type CheckoutStep } from '@prismata/react/blocks';

const countries: AddressDescriptor[] = [{ country: 'PT', countryLabel: 'Portugal', fields: [
  { name: 'line1', label: 'Address', autoComplete: 'address-line1', required: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2', required: true },
  { name: 'postcode', label: 'Postcode', autoComplete: 'postal-code', required: true, description: 'For example, 1100-148' },
] }];

export default function Checkout() {
  const [step, setStep] = useState<CheckoutStep>('address');
  const [value, setValue] = useState<AddressValue>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <CheckoutBlock
      step={step}
      onStepChange={(next) => { setErrors({}); setStep(next); }}
      onContinue={(current) => {
        if (current === 'address' && !value['postcode']) { setErrors({ postcode: 'Enter a postcode' }); return; }
        setStep(current === 'address' ? 'shipping' : 'payment');
      }}
      onPlaceOrder={() => {}}
      errors={errors}
      address={{ countries, country: 'PT', onCountryChange: () => {}, value, onChange: setValue }}
      shipping={{ defaultValue: 'standard', options: [
        { value: 'standard', label: 'Standard', price: { amount: 6, currency: 'EUR' }, estimate: '3 to 5 working days' },
        { value: 'express', label: 'Express', price: { amount: 14, currency: 'EUR' }, estimate: 'Next working day' },
      ] }}
      payment={{ defaultValue: 'new', provider: <Text tone="muted">Your payment provider’s card element goes here.</Text> }}
      summary={{ lines: [{ id: 'sub', label: 'Lighthouse print, A3', amount: { amount: 45, currency: 'EUR' } }, { id: 'ship', label: 'Delivery', amount: { amount: 6, currency: 'EUR' } }], total: { amount: 51, currency: 'EUR' } }}
    />
  );
}
