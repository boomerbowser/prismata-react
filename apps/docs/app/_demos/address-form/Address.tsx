'use client';
/* Demo: Address form whose fields change by country. */
import { useState } from 'react';
import { AddressForm, Button, type AddressDescriptor, type AddressValue } from '@prismata/react';

const countries: AddressDescriptor[] = [
  { country: 'GB', countryLabel: 'United Kingdom', fields: [
    { name: 'line1', label: 'Address', autoComplete: 'address-line1', required: true },
    { name: 'city', label: 'Town or city', autoComplete: 'address-level2', required: true },
    { name: 'postcode', label: 'Postcode', autoComplete: 'postal-code', required: true, description: 'For example, SW1A 1AA' },
  ] },
  { country: 'US', countryLabel: 'United States', fields: [
    { name: 'line1', label: 'Street address', autoComplete: 'address-line1', required: true },
    { name: 'city', label: 'City', autoComplete: 'address-level2', required: true },
    { name: 'state', label: 'State', autoComplete: 'address-level1', required: true, options: [{ value: 'CA', label: 'California' }, { value: 'NY', label: 'New York' }] },
    { name: 'zip', label: 'ZIP code', autoComplete: 'postal-code', required: true },
  ] },
];

export default function Address() {
  const [country, setCountry] = useState('GB');
  const [value, setValue] = useState<AddressValue>({});
  return (
    <div style={{ maxInlineSize: 420 }}>
      <AddressForm countries={countries} country={country} onCountryChange={setCountry} value={value} onChange={setValue}>
        <Button type="submit" variant="primary">Save this address</Button>
      </AddressForm>
    </div>
  );
}
