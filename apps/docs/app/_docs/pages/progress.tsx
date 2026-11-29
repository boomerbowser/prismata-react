import type { DocModule } from '../types';

const doc: DocModule = {
  lead: 'How far a task has got, or that it is under way.',
  imports: ['Progress'],
  choose: { prefer: 'Use a progress bar for work with a known end: uploads, imports, steps done.', instead: [{ id: 'loader', when: 'there is no measure of how far.' }, { id: 'ring-progress', when: 'space is square.' }, { id: 'kpi-tile', when: 'it is a goal, not a task.' }] },
  examples: [{ id: 'upload', title: 'Determinate, indeterminate and paused', file: 'progress/Upload.tsx', align: 'start',
    body: <>Without a <code className="inline">value</code> it is indeterminate and carries none, rather than a fake one. A paused or failed bar says so in words.</> }],
  props: 'Progress',
  a11y: { roles: 'role progressbar, named by its visible label, with aria-valuenow only when determinate.', keys: [], notes: ['Values outside the range are clamped, never drawn past the track.'] },
  motion: [{ recipe: 'progress-change', marks: 'The fill follows the real value; activity-travel plays while indeterminate and stops when work resolves.', live: 'progress/Upload.tsx' }],
  related: ['ring-progress', 'semi-circle-progress', 'loader', 'upload'],
};

export default doc;
