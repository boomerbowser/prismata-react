import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Abbr, Blockquote, Prose } from '../Prose/index.js';
import { Cite, ProseList, ProseListItem } from '../ProseList/index.js';
import { CodeBlock } from '../CodeBlock/index.js';
import { GradientText } from '../GradientText/index.js';
import { Highlight, Mark } from '../Highlight/index.js';
import { NumberFormatter } from '../NumberFormatter/index.js';
import { Text } from '../Text/index.js';
import { TextBalance } from '../TextBalance/index.js';
import { Display, Lead, Title } from './index.js';
import { Truncate } from '../Truncate/index.js';

const meta = {
  title: 'Typography/The board',
  component: Title,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (06 Data display and typography).' } },
  },
} satisfies Meta<typeof Title>;

export default meta;
type Story = StoryObj;

const Row = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>{children}</div>;
const Cell = ({ children, width = 336 }: { children: ReactNode; width?: number }): React.JSX.Element => <div style={{ inlineSize: width }}>{children}</div>;
const sentence = 'Revenue grew across every region, led by the new Lisbon studio.';

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      <Row><Title level={2} step="title">Quarterly report</Title></Row>
      <Row>
        <Cell width={270}><Text>{sentence}</Text></Cell>
        <Cell width={270}><Text tone="muted">{sentence}</Text></Cell>
        <Cell width={270}><Text truncate>{sentence}</Text></Cell>
        <Cell width={270}><Text decoration="underline">{sentence}</Text></Cell>
      </Row>
      <Row>
        <Cell><Blockquote>“Ship it when the copy reads well out loud.”</Blockquote></Cell>
        <Cell><Blockquote attribution="Ana Silva, design lead">“Ship it when the copy reads well out loud.”</Blockquote></Cell>
      </Row>
      <Row><Text>Ship the <Mark>release notes</Mark> today.</Text></Row>
      <Row>
        <Cell><Prose><h2>Release notes</h2><p>This release brings the new card and table materials to every palette.</p><ul><li>Cards keep their Haze in a frame</li><li>Tables gain a header band</li></ul></Prose></Cell>
        <div className="pr-resin flat panel" style={{ inlineSize: 320, padding: '32px 40px', boxSizing: 'border-box' }}><Highlight query="report">Quarterly report for Q3</Highlight></div> {/* prismata-allow-literal: the board's results panel */}
      </Row>
      <Row>
        <Title level={3} step="heading"><NumberFormatter weight="strong" step="subheading" value={1284500} format={{ style: 'currency', currency: 'EUR' }} /></Title>
        <Display>Ship it Friday</Display>
        <div><Title level={1} step="title">Heading 1</Title><Title level={2} step="heading">Heading 2</Title><Title level={3} step="subheading">Heading 3</Title></div>
        <Cell width={320}><Lead>Prismata gives every surface a material and every state a family.</Lead></Cell>
      </Row>
      <Row>
        <Cell width={260}><ProseList><li>Draft the brief</li><li>Review the copy</li><li>Export assets</li></ProseList></Cell>
        <Cell width={260}><ProseList><ProseListItem checked>Draft the brief</ProseListItem><ProseListItem checked>Review the copy</ProseListItem><ProseListItem checked={false}>Export assets</ProseListItem></ProseList></Cell>
        <Cell width={352}><CodeBlock language="shell">{'pnpm add\n  @prismata/core\npnpm build'}</CodeBlock></Cell>
      </Row>
      <Row>
        <Cell width={300}><Truncate lines={2} expandLabel="Show more" collapseLabel="Show less">The launch moved to Friday so the copy can be checked once more, and the assets exported at every size we ship.</Truncate></Cell>
        <div><Text>“Reads well out loud.”</Text><Cite>Ana Silva, Design notes</Cite></div>
        <Text>Targets meet <Abbr expansion="Web Content Accessibility Guidelines">WCAG</Abbr> 2.2 at 44pt.</Text>
      </Row>
      <Row>
        <Cell width={200}><Title level={3} step="heading"><TextBalance>Every surface gets its own material</TextBalance></Title></Cell>
        <GradientText level={3} step="display">Prismata</GradientText>
      </Row>
    </div>
  ),
};
