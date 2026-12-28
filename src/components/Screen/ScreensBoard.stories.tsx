import { composeStories, type Meta, type StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import * as ScreenStories from '../Screen/Screen.stories.js';
import * as PageHeaderStories from '../PageHeader/PageHeader.stories.js';
import * as ViewStackStories from '../ViewStack/ViewStack.stories.js';
import * as MasterDetailStories from '../MasterDetail/MasterDetail.stories.js';
import * as SplitViewStories from '../SplitView/SplitView.stories.js';
import * as CommandBarStories from '../CommandBar/CommandBar.stories.js';
import * as StatusBarStories from '../StatusBar/StatusBar.stories.js';
import * as WorkspaceStories from '../Workspace/Workspace.stories.js';
import * as FocusModeStories from '../FocusMode/FocusMode.stories.js';
import * as EmptyScreenStories from '../EmptyScreen/EmptyScreen.stories.js';
import * as ErrorScreenStories from '../ErrorScreen/ErrorScreen.stories.js';
import * as LoadingScreenStories from '../LoadingScreen/LoadingScreen.stories.js';
import * as OfflineScreenStories from '../OfflineScreen/OfflineScreen.stories.js';
import * as NotFoundScreenStories from '../NotFoundScreen/NotFoundScreen.stories.js';
import * as PermissionScreenStories from '../PermissionScreen/PermissionScreen.stories.js';
import { Screen } from './Screen.js';

/* Every screen's own stories on one page, in the board's order (10 Blocks and screens), so
   the page can't say one thing and the screen's documentation another. */
const meta = {
  title: 'Screens/The board',
  component: Screen,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (10 Blocks and screens). Each cell is a small window of its own.' } },
  },
} satisfies Meta<typeof Screen>;

export default meta;
type Story = StoryObj;

const screen = composeStories(ScreenStories);
const pageHeader = composeStories(PageHeaderStories);
const viewStack = composeStories(ViewStackStories);
const masterDetail = composeStories(MasterDetailStories);
const splitView = composeStories(SplitViewStories);
const commandBar = composeStories(CommandBarStories);
const statusBar = composeStories(StatusBarStories);
const workspace = composeStories(WorkspaceStories);
const focusMode = composeStories(FocusModeStories);
const emptyScreen = composeStories(EmptyScreenStories);
const errorScreen = composeStories(ErrorScreenStories);
const loadingScreen = composeStories(LoadingScreenStories);
const offlineScreen = composeStories(OfflineScreenStories);
const notFoundScreen = composeStories(NotFoundScreenStories);
const permissionScreen = composeStories(PermissionScreenStories);

const ROWS: [title: string, states: ComponentType[]][] = [
  ['Screen', [screen.Default]],
  ['Page header', [pageHeader.Default, pageHeader.Condensed]],
  ['View stack', [viewStack.AtTheRoot, viewStack.Pushed]],
  ['Master and detail', [masterDetail.Default, masterDetail.NothingChosen]],
  ['Split view', [splitView.Default, splitView.Collapsed]],
  ['Command bar', [commandBar.Default, commandBar.Overflowing]],
  ['Status bar', [statusBar.AtRest, statusBar.Busy, statusBar.Error]],
  ['Workspace', [workspace.Default]],
  ['Focus mode', [focusMode.Off, focusMode.On]],
  ['Empty screen', [emptyScreen.Default, emptyScreen.NoResults]],
  ['Error screen', [errorScreen.Default, errorScreen.WithAReference]],
  ['Loading screen', [loadingScreen.Default, loadingScreen.ShapeNotKnownYet]],
  ['Offline screen', [offlineScreen.Default, offlineScreen.Reconnecting]],
  ['Not found screen', [notFoundScreen.Default]],
  ['Permission screen', [permissionScreen.Denied, permissionScreen.Requesting, permissionScreen.NothingTheReaderCanDo]],
];

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 48 }}>{/* prismata-allow-literal: this page's own layout */}
      {ROWS.map(([title, states]) => (
        <section key={title} style={{ display: 'grid', gap: 16 }}>{/* prismata-allow-literal: as above */}
          <h2 style={{ margin: 0, fontSize: 'var(--pr-text-caption-size)' }}>{title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 560px), 1fr))', alignItems: 'start', gap: 32 }}>{/* prismata-allow-literal: as above */}
            {states.map((State, index) => <div key={index}><State /></div>)}
          </div>
        </section>
      ))}
    </div>
  ),
};
