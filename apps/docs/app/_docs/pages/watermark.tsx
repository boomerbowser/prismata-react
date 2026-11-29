import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'A faint repeated word laid over content, such as Draft or Confidential.',
  imports: ['Watermark'],
  choose: { prefer: 'Use a watermark to mark a document’s status visually.', instead: [{ id: 'status-badge', when: 'the status should be read; a watermark is not.' }] },
  examples: [{ id: 'draft', title: 'Draft', file: 'watermark/Draft.tsx', align: 'start' }],
  props: 'Watermark',
  a11y: { roles: 'aria-hidden: decoration that must not be read.', keys: [], notes: ['Say the status in text as well, where it matters.'] },
  motion: [],
  related: ['status-badge'],
};

export default doc;
