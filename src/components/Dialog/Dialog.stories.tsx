import { useState } from 'react';
import { ariaArgTypes } from '../../../.storybook/react-aria.js';
import type { DialogProps } from './Dialog.js';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from './Dialog.js';
import { Button } from '../Button/Button.js';
import { only } from '../../../.storybook/environment.js';

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  /* The callbacks as actions, so the Actions panel shows what fired and with
     what. They are declared by hand because this Storybook uses `react-docgen`,
     not `react-docgen-typescript` (see `.storybook/main.ts`), and react-docgen
     reads a component's own interface without resolving what it extends. Every
     callback here is inherited from a React Aria interface, so docgen cannot
     see any of them. Each was checked against the compiler. */
  argTypes: {
    ...ariaArgTypes<DialogProps>({
      isOpen: true,
      onOpenChange: true,
    }),
  },
  parameters: {
    docs: {
      description: {
        component:
          'Prismata 4.0\'s dialog: a Resin frame holding the Haze reading surface, with the '
          + 'actions on the Resin below it, over an overlay (Glimmer by default; `overlay` picks '
          + 'one of the five). React Aria owns focus containment, its return on close, Escape and '
          + 'scroll locking.',
      },
    },
  },
  args: { title: 'Discard changes?' },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opened from a trigger, which is how focus return can be observed. */
export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onPress={() => setOpen(true)}>Open dialog</Button>
        <Dialog
          {...only(args)}
          isOpen={open}
          onOpenChange={setOpen}
          actions={(
            <>
              <Button variant="quiet" onPress={() => setOpen(false)}>Keep editing</Button>
              <Button variant="primary" onPress={() => setOpen(false)}>Discard</Button>
            </>
          )}
        >
          <p style={{ margin: 0 }}>
            Your edits will be lost. This cannot be undone.
          </p>
        </Dialog>
      </>
    );
  },
};

/** Not dismissable by the scrim, so a stray click cannot discard work. */
export const NotDismissable: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onPress={() => setOpen(true)}>Open</Button>
        <Dialog {...only(args)} isOpen={open} onOpenChange={setOpen} isDismissable={false}>
          <p style={{ margin: '0 0 var(--pr-space)' }}>Escape still closes this.</p>
          <Button onPress={() => setOpen(false)}>Close</Button>
        </Dialog>
      </>
    );
  },
};
