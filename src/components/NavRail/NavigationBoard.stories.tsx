import type { Meta, StoryObj } from '@storybook/react-vite';
import { MenuTrigger, Menu, MenuItem, Popover } from 'react-aria-components';
import type { ReactNode } from 'react';
import { Anchor } from '../Anchor/Anchor.js';
import { BottomNavigation } from '../BottomNavigation/BottomNavigation.js';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs.js';
import { Burger } from '../Burger/Burger.js';
import { Button } from '../Button/Button.js';
import { Dock } from '../Dock/Dock.js';
import { Menubar } from '../Menubar/Menubar.js';
import { NavLink } from '../NavLink/NavLink.js';
import { NavRail } from './NavRail.js';
import { NavigationMenu } from '../NavigationMenu/NavigationMenu.js';
import { Pagination } from '../Pagination/Pagination.js';
import { Stepper, type StepState } from '../Stepper/Stepper.js';
import { TableOfContents } from '../TableOfContents/TableOfContents.js';
import { Tabs } from '../Tabs/Tabs.js';
import { TreeView } from '../TreeView/TreeView.js';

const meta = {
  title: 'Navigation/The board',
  component: NavRail,
  parameters: {
    docs: { description: { component: 'Every component of the category in the states the baseline draws, in the board\'s order (05 Navigation, overlays and feedback).' } },
  },
} satisfies Meta<typeof NavRail>;

export default meta;
type Story = StoryObj;

const icon = (d: string): ReactNode => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const folder = icon('M3 6h7l2 3h9v10H3z');
const home = icon('M3 11l9-8 9 8v9h-6v-6H9v6H3z');
const search = icon('M16 16l5 5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z');
const person = icon('M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6');

const Row = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--pr-spacing-xl)', alignItems: 'flex-start' }}>{children}</div>
);

const rail = [
  { id: 'overview', label: 'Overview', href: '#overview', icon: home },
  { id: 'projects', label: 'Projects', href: '#projects', icon: folder },
  { id: 'reports', label: 'Reports', href: '#reports', icon: search },
  { id: 'settings', label: 'Settings', href: '#settings', icon: person },
];
const dock = ['Home', 'Search', 'Library'].map((label) => ({ id: label, label, href: `#${label}` }));
const tabs = ['Day', 'Week', 'Month'].map((label) => ({ id: label, label, content: `${label} view` }));
const bottom = [
  { id: 'home', label: 'Home', href: '#home', icon: home },
  { id: 'search', label: 'Search', href: '#search', icon: search },
  { id: 'profile', label: 'Profile', href: '#profile', icon: person },
];
/* The second of three, in a state the page holds. */
const second = <Item extends object>(items: Item[], extra: object): Item[] => items.map((item, at) => (at === 1 ? { ...item, ...extra } : item));

const trail = [{ id: 'home', label: 'Home', href: '#home' }, { id: 'projects', label: 'Projects', href: '#projects' }, { id: 'atlas', label: 'Atlas' }];
const steps = (state: StepState, isDisabled = false) => [
  { id: 'details', label: 'Details', state: 'complete' as const },
  { id: 'review', label: 'Review', state, isDisabled },
  { id: 'send', label: 'Send' },
];
const files = (extra: object = {}) => [
  { id: 'reports', label: 'Reports', children: [{ id: 'q3', label: 'Q3 summary', ...extra }, { id: 'q4', label: 'Q4 plan' }] },
  { id: 'settings', label: 'Settings' },
];
const contents = [
  { id: 'overview', label: 'Overview', level: 1 }, { id: 'install', label: 'Install', level: 1 },
  { id: 'npm', label: 'With npm', level: 2 }, { id: 'usage', label: 'Usage', level: 1 },
];
const nothing = (): void => undefined;

/** Held for display, so a missing or misplaced part shows at a glance beside the board. */
export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--pr-spacing-xl)' }}>
      <Row>
        <Anchor href="#notes">Release notes</Anchor>
        <Anchor href="#notes" state="convex">Release notes</Anchor>
        <Anchor href="#notes" state="focus">Release notes</Anchor>
        <Anchor href="#notes" isExternal>Release notes</Anchor>
      </Row>
      <Row>
        <NavLink href="#projects" icon={folder}>Projects</NavLink>
        <NavLink href="#projects" icon={folder} state="convex">Projects</NavLink>
        <NavLink href="#projects" icon={folder} state="focus">Projects</NavLink>
        <NavLink href="#projects" icon={folder} isCurrent>Projects</NavLink>
        <NavLink href="#projects" icon={folder} isDisabled>Projects</NavLink>
      </Row>
      <Row>
        <NavRail items={rail} currentId="overview" aria-label="Expanded" />
        <NavRail items={rail} currentId="overview" isCollapsed aria-label="Collapsed" />
        <NavRail items={rail} currentId="overview" isNarrow aria-label="Narrow" />
      </Row>
      <Row>
        <Dock items={dock} currentId="Home" aria-label="Dock at rest" />
        <Dock items={dock} currentId="Search" aria-label="Dock, second" />
        <Dock items={second(dock, { state: 'convex' })} currentId="Home" aria-label="Dock, hover" />
      </Row>
      <Row>
        <Breadcrumbs items={trail} label="Trail" />
        <Breadcrumbs items={[trail[0]!, { id: 'a', label: 'Teams', href: '#teams' }, trail[1]!, trail[2]!]} maxItems={3} label="Collapsed trail" />
      </Row>
      <Row>
        <Tabs label="Range" items={tabs} />
        <Tabs label="Range, hover" items={second(tabs, { state: 'convex' })} />
        <Tabs label="Range, focus" items={second(tabs, { state: 'focus' })} />
        <Tabs label="Range, second" items={tabs} defaultSelectedKey="Week" />
        <Tabs label="Range, disabled" items={second(tabs, { isDisabled: true })} />
      </Row>
      <Row>
        <Pagination total={12} page={1} onPageChange={nothing} aria-label="First page" />
        <Pagination total={12} page={2} onPageChange={nothing} aria-label="Second page" />
      </Row>
      <Row>
        {(['upcoming', 'current', 'complete', 'error'] as const).map((state) => (
          <div key={state} style={{ inlineSize: 288 }}><Stepper steps={steps(state)} aria-label={`Second step ${state}`} /></div>
        ))}
        <div style={{ inlineSize: 288 }}><Stepper steps={steps('upcoming', true)} aria-label="Second step disabled" /></div>
      </Row>
      <Row>
        <Burger isOpen={false} onOpenChange={nothing} label="Closed" />
        <Burger isOpen onOpenChange={nothing} label="Open" />
        <Burger isOpen={false} onOpenChange={nothing} label="Hover" state="convex" />
        <Burger isOpen={false} onOpenChange={nothing} label="Focus" state="focus" />
      </Row>
      <Row>
        {([['Collapsed', {}, {}], ['Expanded', { defaultExpandedKeys: ['reports'] }, {}],
          ['Selected', { defaultExpandedKeys: ['reports'], selectionMode: 'single', defaultSelectedKeys: ['q3'] }, {}],
          ['Disabled', { defaultExpandedKeys: ['reports'] }, { isDisabled: true }],
          ['Loading', { defaultExpandedKeys: ['reports'] }, { isLoading: true, label: 'Loading…' }]] as const).map(([label, props, extra]) => (
            <div key={label} style={{ inlineSize: 240 }}><TreeView label={label} items={files(extra)} {...props} /></div>
        ))}
      </Row>
      <Row>
        {([['At rest', {}], ['Second current', {}], ['Second pressed', { state: 'dipped' }], ['Second focused', { state: 'focus' }]] as const).map(([label, extra], at) => (
          <div key={label} style={{ inlineSize: 340 }}><BottomNavigation items={second(bottom, extra)} currentId={at === 1 ? 'search' : 'home'} aria-label={label} /></div>
        ))}
      </Row>
      <Row>
        <NavigationMenu aria-label="Site" sections={['Products', 'Docs', 'Pricing'].map((label) => ({ id: label, label, children: <Anchor href={`#${label}`}>{label}</Anchor> }))} />
        <Menubar aria-label="Document">
          {['File', 'Edit', 'View'].map((name) => (
            <MenuTrigger key={name}>
              <Button>{name}</Button>
              <Popover><Menu aria-label={name}><MenuItem>Undo</MenuItem></Menu></Popover>
            </MenuTrigger>
          ))}
        </Menubar>
      </Row>
      <Row>
        <div style={{ inlineSize: 232 }}><TableOfContents entries={contents} label="Contents" /></div>
        <div style={{ inlineSize: 232 }}><TableOfContents entries={contents} activeId="install" label="Contents, second" /></div>
      </Row>
    </div>
  ),
};
