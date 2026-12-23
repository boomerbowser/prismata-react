import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AppShell } from './AppShell.js';
import { AppBar } from '../AppBar/AppBar.js';
import { Resizable } from '../Resizable/Resizable.js';
import { Button } from '../Button/Button.js';
import { NavLink } from '../NavLink/NavLink.js';
import { Card } from '../Card/Card.js';
import { Stack } from '../Stack/Stack.js';

const icon = (d: string): React.JSX.Element => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const SECTIONS = [
  ['Overview', 'M3 11l9-8 9 8v9h-6v-6H9v6H3z'],
  ['Materials', 'M3 6h7l2 3h9v10H3z'],
  ['Components', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
  ['Catalogue', 'M5 4h14v16H5zM9 4v16'],
] as const;

const meta = {
  title: 'Application/Shell',
  component: AppShell,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The material assignment of a whole view, in one place: Plastic underneath, Frost for '
          + 'the supporting panels, Resin for the floating destination group. That ordering is '
          + 'Prismata\'s hierarchy at the largest scale. A Resin sidebar with a Frost dock inverts it.\n\n'
          + 'The shell also owns the landmarks, with one main per view, so the regions are props '
          + 'and not children a caller arranges. Collapsed, the sidebar is a strip of icons, and '
          + 'each destination keeps its name.\n\n'
          + 'The app bar is a Frost panel over the content region, which scrolls beneath it.',
      },
    },
  },
} satisfies Meta<typeof AppShell>;

/* A region scrolls, so it cuts off a shadow that has no room. */
const room = { padding: 'var(--pr-space) var(--pr-space) var(--pr-spacing-2xl)' };

export default meta;
type Story = StoryObj<typeof meta>;

export const Shell: Story = {
  render: function Shell() {
    const [collapsed, setCollapsed] = useState(false);
    return (
      <AppShell
        header={(
          <AppBar
            title="Workspace"
            titleAs="h1"
            actions={<Button variant="quiet" onPress={() => setCollapsed((was) => !was)}>
              {collapsed ? 'Expand sections' : 'Collapse sections'}
            </Button>}
          />
        )}
        sidebar={(
          <Stack gap="xs">
            {SECTIONS.map(([label, d], at) => (
              <NavLink key={label} href={`#${label}`} icon={icon(d)} isCurrent={at === 0}>{label}</NavLink>
            ))}
          </Stack>
        )}
        isCollapsed={collapsed}
        destinations={(
          <>
            <a href="#home" aria-current="page">Home</a>
            <a href="#search">Search</a>
            <a href="#profile">Profile</a>
          </>
        )}
      >
        <Stack gap="lg">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
            <Card key={n} aria-label={`Section ${n}`}>Section {n}. The content passes beneath the bar.</Card>
          ))}
        </Stack>
      </AppShell>
    );
  },
};

/** The handle is a separator with a value, so the size is announced as it changes.
 *  The arrow keys move it, because pointer dragging is never the only route. */
export const Resizing: Story = {
  render: () => (
    <div style={{ height: '320px' /* prismata-allow-literal: story box, so the split has somewhere to be */ }}>
      <Resizable
        aria-label="Resize the panel"
        defaultSize={260}
        minSize={140}
        maxSize={520}
        secondary={<div style={room}><Card aria-label="Rest">The rest of the view.</Card></div>}
      >
        <div style={room}><Card aria-label="Panel">Focus the handle and use the arrow keys.</Card></div>
      </Resizable>
    </div>
  ),
};
