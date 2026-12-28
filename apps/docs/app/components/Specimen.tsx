'use client';

/* A running part for each category's tile (design/docs-site, the Components
 * boards). They are the library's own components in the site's theme. */
import type { ReactNode } from 'react';
import {
  Alert, AppBar, Button, CommandBar, Group, IconButton, Kbd, List, ListItem, QuantityStepper, SearchInput, SegmentedControl,
  Slider, SparkLine, Stack, Switch, Text, Title,
} from '@prismata/react';
import { Icon } from '../_site/Icon';

const SHOW: Record<string, () => ReactNode> = {
  actions: () => <Group gap="md"><Button variant="primary">Publish</Button><Button>Save draft</Button></Group>,
  inputs: () => (
    <div className="part-fields">
      <SearchInput label="Search" placeholder="Search" />
      <Stack gap="md" className="part-more">
        <Slider label="Volume" defaultValue={60} />
        <Switch defaultSelected>Notify me</Switch>
      </Stack>
    </div>
  ),
  layout: () => (
    <AppBar title="Reports" isBanner={false} actions={(
      <><IconButton label="Search" icon={<Icon name="search" size={20} />} variant="quiet" /><IconButton label="Account" icon={<Icon name="user" size={20} />} variant="quiet" /></>
    )} />
  ),
  navigation: () => <SegmentedControl label="Range" labelHidden defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />,
  feedback: () => <Alert status="info" title="New version ready">Restart to update.</Alert>,
  'data-display': () => (
    <List framed aria-label="Documents">
      <ListItem trailing="Today">Quarterly report</ListItem>
      <ListItem trailing="Monday">Launch plan</ListItem>
    </List>
  ),
  /* The library opens a menu over the page, so its still picture is core's own
     panel and fill. */
  overlays: () => <div className="part-menu pr-resin panel"><div className="pr-haze"><Text weight="strong">Rename</Text><Text weight="strong">Duplicate</Text></div></div>,
  typography: () => <Group gap="md" align="end"><span className="part-type">Aa</span><Title level={3} step="title">Manrope</Title></Group>,
  charts: () => <Group gap="xl" align="center"><span className="part-figure">€48.2k</span><SparkLine values={[4, 6, 5, 8, 7, 9, 10]} width={132} height={40} summary="Rising" /></Group>,
  media: () => (
    <Group gap="md">
      <IconButton label="Back" icon={<Icon name="skip-back" size={20} />} />
      <button type="button" className="pr-button primary icon-only" aria-label="Play"><span className="pr-button-face"><Icon name="play" size={20} /></span></button>
      <IconButton label="Forward" icon={<Icon name="skip-forward" size={20} />} />
    </Group>
  ),
  commerce: () => <QuantityStepper label="Quantity" defaultValue={2} minValue={1} maxValue={9} />,
  screens: () => <CommandBar aria-label="Text" renderOverflow={() => null}><Button variant="quiet">Bold</Button><Button variant="quiet">Italic</Button><Button variant="quiet">Link</Button></CommandBar>,
  utility: () => <Group gap="md"><Kbd>⌘</Kbd><Kbd>K</Kbd></Group>,
};

export function Specimen({ category }: { category: string }) {
  const show = SHOW[category];
  if (!show) throw new Error(`app/components/Specimen.tsx has nothing to show for the category "${category}"`);
  return <div className={`part part-${category}`}>{show()}</div>;
}
