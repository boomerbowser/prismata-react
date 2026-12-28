import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button/Button.js';
import { CopyButton } from '../components/CopyButton/CopyButton.js';
import { Upload } from '../components/FileInput/FileInput.js';
import { Text } from '../components/Text/Text.js';
import { TextInput } from '../components/TextInput/TextInput.js';
import { TreeView } from '../components/TreeView/TreeView.js';

const meta = {
  title: 'Foundations/Growth',
  parameters: {
    docs: { description: { component: 'What makes a component grow and shrink, by core\'s patterns (`grows`, CONTRACT 12). Each part has its switch, and something after it that has to move with it.' } },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/* A: a ring opens beside a label. B: a label changes. D: a message opens below. E: a
   row opens below. */
export const MakingRoom: Story = {
  render: function MakingRoomStory() {
    const [invalid, setInvalid] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    return (
      <div style={{ display: 'grid', gap: 24, inlineSize: 360, justifyItems: 'start' }}>
        <div data-growth="label"><CopyButton value="npm i @prismata/react" /></div>
        <div data-growth="message" style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
          <TextInput label="Email" defaultValue="ada" isInvalid={invalid} errorMessage="Enter a whole address, such as ada@example.com." />
          <Button onPress={() => { setInvalid((on) => !on); }}>Check the address</Button>
        </div>
        <div data-growth="row" style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
          <Upload label="Attachments" files={[{ id: 'plan', name: 'plan.pdf', size: 48200 }, ...(uploading ? [{ id: 'photo', name: 'photo.jpg', progress: 0.4 }] : [])]} />
          <Button onPress={() => { setUploading((on) => !on); }}>Add a photo</Button>
        </div>
        <div data-growth="ring" style={{ display: 'grid', gap: 12, inlineSize: '100%' }}>
          <TreeView label="Reports" defaultExpandedKeys={['reports']} items={[{ id: 'reports', label: 'Reports', isLoading: loading, children: [{ id: 'q3', label: 'Q3 summary' }] }]} />
          <Button onPress={() => { setLoading((on) => !on); }}>Load the reports</Button>
        </div>
        <Text>The end of the page.</Text>
      </div>
    );
  },
};
