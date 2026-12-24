import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Button } from '../Button/index.js';
import { Card } from '../Card/index.js';
import { DragHandle } from '../DragHandle/index.js';
import { DropIndicator } from '../DropIndicator/index.js';
import { QRCode } from '../QRCode/index.js';
import { ReducedEffects } from '../ReducedEffects/index.js';
import { Resizable } from '../Resizable/index.js';
import { Watermark } from '../Watermark/index.js';
import { Toolbar } from './index.js';

const meta = {
  title: 'Utility/The board',
  component: Toolbar,
  parameters: {
    docs: { description: { component: 'The parts of the category that have a look of their own, in the board\'s order (07 Layout and utility). The rest are behaviour, and `Utility / Behaviour` holds them.' } },
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj;

const Row = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>{children}</div>;
const Cell = ({ children, width = 320 }: { children: ReactNode; width?: number }): React.JSX.Element => <div style={{ inlineSize: width, maxInlineSize: '100%' }}>{children}</div>;
const Frame = ({ children }: { children: ReactNode }): React.JSX.Element => <Cell><div className="pr-resin panel" style={{ display: 'grid', gap: 'var(--pr-floor-beside)', padding: 'var(--pr-floor-nest)' }}>{children}</div></Cell>;
const Handle = ({ name, isDisabled = false, isDropTarget = false }: { name: string; isDisabled?: boolean; isDropTarget?: boolean }): React.JSX.Element => (
  <DragHandle getItems={() => [{ 'text/plain': name }]} handleLabel={`Move ${name}`} isDisabled={isDisabled} isDropTarget={isDropTarget}>{name}</DragHandle>
);
const Panes = (props: { label: string; size?: number; isDisabled?: boolean }): React.JSX.Element => (
  <Cell width={352}><Resizable aria-label={props.label} defaultSize={props.size ?? 140} minSize={96} maxSize={172} isDisabled={props.isDisabled ?? false} secondary="Two" style={{ blockSize: 136 }}>One</Resizable></Cell> /* prismata-allow-literal: the board's region */
);
const Drop = ({ label, invalid = false }: { label: string; invalid?: boolean }): React.JSX.Element => (
  <Cell>
    <div role="listbox" aria-label={label} className="pr-resin panel" style={{ display: 'grid', padding: 'var(--pr-floor-nest)' }}>
      <div role="option" aria-selected={false} className="pr-haze" style={{ padding: 'var(--pr-floor-text-line) var(--pr-floor-text-edge)', borderRadius: 18 /* prismata-allow-literal: the frame's inner corner */, marginBlockEnd: 8 /* prismata-allow-literal: half the space between rows */ }}>Draft the brief</div>
      <DropIndicator isActive isInvalid={invalid} label="Between the brief and the copy" />
      <div role="option" aria-selected={false} className="pr-haze" style={{ padding: 'var(--pr-floor-text-line) var(--pr-floor-text-edge)', borderRadius: 18 /* prismata-allow-literal: as above */, marginBlockStart: 8 /* prismata-allow-literal: as above */ }}>Review the copy</div>
    </div>
  </Cell>
);

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 48, maxInlineSize: 1200 }}>
      <Row>
        <Cell width={300}><Card aria-label="Full effects">Quarterly report</Card></Cell>
        <Cell width={300}><ReducedEffects><Card aria-label="Reduced effects">Quarterly report</Card></ReducedEffects></Cell>
      </Row>
      <Row>
        <Panes label="Resize the first" /><Panes label="Resize the second" size={96} /><Panes label="Resize the third" isDisabled />
      </Row>
      <Row>
        <Cell width={300}><Watermark text="DRAFT"><Card aria-label="Budget"><strong>Budget 2027</strong><br />Not yet signed off.</Card></Watermark></Cell>
        <QRCode value="https://example.com/prismata" size={136} /><QRCode value="loading" size={136} isLoading /><QRCode value="00A1FF93B2" alt="Expired: refresh for a new code" size={136} isExpired />{/* prismata-allow-literal: the board's code */}
      </Row>
      <Row>
        <Frame><Handle name="Draft the brief" /><Handle name="Review the copy" /></Frame>
        <Frame><Handle name="Draft the plan" /><Handle name="Check the plan" isDropTarget /></Frame>
        <Frame><Handle name="Draft the note" isDisabled /></Frame>
      </Row>
      <Row><Drop label="A place to drop" /><Drop label="Not a place to drop" invalid /></Row>
      <Row>
        <Toolbar variant="resin" aria-label="Formatting"><Button variant="quiet">Bold</Button><Button variant="quiet">Italic</Button><Button variant="quiet">Link</Button></Toolbar>
      </Row>
    </div>
  ),
};
