import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'An address whose fields, order and labels follow the country.',
  imports: ['AddressForm'],
  choose: { prefer: 'Use the address form for any postal address.', instead: [{ id: 'fieldset', when: 'you collect something else in a group.' }] },
  examples: [{ id: 'address', title: 'United Kingdom and United States', file: 'address-form/Address.tsx', align: 'start',
    body: <>You describe each country’s fields: label, autocomplete token, required, options and validation. Postcode rules are per country, never one pattern for the world.</> }],
  props: 'AddressForm',
  a11y: { roles: 'A named form of labelled fields, each with its autocomplete token.', keys: [], notes: ['Errors go on the field they are about, including ones the server returns.'] },
  motion: [],
  related: ['fieldset', 'payment-method', 'form-field'],
};

export default doc;
