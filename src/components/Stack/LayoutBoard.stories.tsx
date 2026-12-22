import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { AppBar } from '../AppBar/AppBar.js';
import { AspectRatio } from '../AspectRatio/AspectRatio.js';
import { Button } from '../Button/Button.js';
import { Center } from '../Center/Center.js';
import { Container } from '../Container/Container.js';
import { Divider } from '../Divider/Divider.js';
import { Grid } from '../Grid/Grid.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Menu, MenuItem, MenuTrigger } from '../Menu/index.js';
import { OverflowList } from '../OverflowList/OverflowList.js';
import { ScrollArea } from '../ScrollArea/ScrollArea.js';
import { SimpleGrid } from '../SimpleGrid/SimpleGrid.js';
import { Group, Stack } from './Stack.js';
import { Text } from '../Text/Text.js';

const meta = {
  title: 'Layout/The board',
  component: Stack,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (07 Layout and utility). Most of it has no material, so a dashed outline shows the layout each one makes. The app shell has its own stories under Application.' } },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj;

const outline: CSSProperties = { border: '1px dashed var(--pr-outline)', borderRadius: 12, padding: 16, textAlign: 'center' }; // prismata-allow-literal: an outline that is not a surface
const Box = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={outline}>{children}</div>;
const search = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M16 16l5 5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" /></svg>;
const Row = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'flex-start' }}>{children}</div>;
const pills = (names: string[]): ReactNode[] => names.map((name) => <Button key={name}>{name}</Button>);
const more = (_hidden: readonly ReactNode[], count: number): ReactNode => (
  <MenuTrigger><Button aria-label={`${count} more`}>+{count}</Button><Menu label="More"><MenuItem id="more">Ship</MenuItem></Menu></MenuTrigger>
);

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 32, maxInlineSize: 900 }}>
      <Box><Container style={{ maxInlineSize: 240 }}><Box>A readable width</Box></Container></Box>
      <Row>
        <div style={{ inlineSize: 356 }}><Grid columns={3}><Box>1 of 3</Box><Box>1 of 3</Box><Box>1 of 3</Box></Grid></div>
        <div style={{ inlineSize: 356 }}><SimpleGrid minCellWidth="108px">{[1, 2, 3, 4, 5].map((n) => <Box key={n}>Item {n}</Box>)}</SimpleGrid></div> {/* prismata-allow-literal: the board's cell */}
      </Row>
      <Row>
        <div style={{ inlineSize: 280 }}><Stack><Box>Title</Box><Box>Body</Box><Box>Actions</Box></Stack></div>
        <Group><Button>Edit</Button><Button>Share</Button><Button variant="primary">Publish</Button></Group>
      </Row>
      <Row>
        <div style={{ inlineSize: 300 }}><Stack><Text>Sign in with email</Text><Divider /><Text>Continue with a passkey</Text></Stack></div>
        <div style={{ inlineSize: 300 }}><Stack><Text>Sign in with email</Text><Divider label="or" /><Text>Continue with a passkey</Text></Stack></div>
        <Group><Text>Edit</Text><Divider orientation="vertical" style={{ blockSize: 44 }} /><Text>Share</Text></Group>
      </Row>
      <Row>
        <div style={{ inlineSize: 256 }}><AspectRatio ratio={16 / 9}><div style={{ ...outline, blockSize: '100%', boxSizing: 'border-box' }}>16 : 9</div></AspectRatio></div>
        <div style={{ border: '1px dashed var(--pr-outline)', borderRadius: 12, inlineSize: 280 }}>
          <ScrollArea aria-label="Reports" style={{ blockSize: 168 }}>
            <Stack style={{ paddingBlock: 16 }}>{Array.from({ length: 10 }, (_, at) => <Text key={at}>Report {at + 1}</Text>)}</Stack>
          </ScrollArea>
        </div>
        <div style={{ ...outline, inlineSize: 248, blockSize: 100 }}><Center style={{ blockSize: '100%' }}><Button variant="primary">Continue</Button></Center></div>
      </Row>
      <Row>
        {([false, true] as const).map((isCondensed) => (
          <div key={String(isCondensed)} style={{ inlineSize: 340 }}>
            <AppBar isBanner={false} isCondensed={isCondensed} title="Reports" actions={<IconButton variant="bare" label="Search" icon={search} />} />
          </div>
        ))}
      </Row>
      <Row>
        <div style={{ inlineSize: 380 }}><OverflowList renderOverflow={more}>{pills(['Design', 'Build', 'Ship'])}</OverflowList></div>
        <div style={{ inlineSize: 300 }}><OverflowList renderOverflow={more}>{pills(['Design', 'Build', 'Ship'])}</OverflowList></div>
      </Row>
    </div>
  ),
};
