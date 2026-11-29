import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A QR code on Haze, with the encoded value as text.',
  imports: ['QRCode'],
  choose: { prefer: 'Use a QR code to move a link or code to a phone.', instead: [{ id: 'copy-button', when: 'people are already on the device.' }] },
  examples: [{ id: 'link', title: 'A link', file: 'qr-code/Link.tsx',
    body: <><code className="inline">level</code> sets error correction. With <code className="inline">isExpired</code> it says the code has expired rather than showing a stale one.</> }],
  props: 'QRCode',
  a11y: { roles: 'An image whose text alternative carries the encoded value.', keys: [], notes: [] },
  motion: [],
  related: ['copy-button'],
};

export default doc;
