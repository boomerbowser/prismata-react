import type { Meta, StoryObj } from '@storybook/react-vite';
import { DragHandle } from './DragHandle.js';

const item = (label: string) => () => [{ 'text/plain': label }];

const meta = {
  title: 'Utilities/DragHandle',
  component: DragHandle,
  parameters: {
    docs: {
      description: {
        component:
          'A Haze row with a grip at its start, for a list in a frame. The grip is a bare control with '
          + 'the grab cursor. The item is what rises while it is carried, not the grip.\n\n'
          + 'A button, not a decorated div: React Aria\'s drag button carries the keyboard state machine, '
          + 'and a screen reader needs something it can activate to start one.',
      },
    },
  },
  args: {
    getItems: item('Quarterly report'),
    handleLabel: 'Drag Quarterly report',
    children: 'Quarterly report',
  },
  /* The row is a Haze fill, so it sits in a frame. */
  decorators: [(Row) => <div className="pr-resin panel" style={{ inlineSize: 320, padding: 'var(--pr-floor-nest)' }}><Row /></div>],
} satisfies Meta<typeof DragHandle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { isDisabled: true } };
