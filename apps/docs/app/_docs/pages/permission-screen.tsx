import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'Asks for a permission, saying which and why.',
  imports: ['PermissionScreen'],
  choose: { prefer: 'Use a permission screen before a feature that needs a device permission or access right.', instead: [{ id: 'empty-state', when: 'access is missing for part of a view.' }] },
  examples: [{ id: 'camera', title: 'Camera', file: 'permission-screen/Camera.tsx', frame: true, minHeight: 320 }],
  props: 'PermissionScreen',
  a11y: { roles: 'A region with a heading naming the permission; the request is a real button.', keys: [[['Enter', 'Space'], 'Requests access']], notes: [] },
  motion: [],
  related: ['error-screen', 'empty-screen'],
};

export default doc;
