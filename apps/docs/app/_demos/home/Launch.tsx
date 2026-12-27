'use client';
/* Demo: the home page's working screen. Every element is a Prismata React
   component, layout included, so this file renders the same in your app. */
import {
  Avatar, Button, Group, SegmentedControl, SimpleGrid, Slider, Stack, StatCard, Switch, Tabs, Text, Title, Workspace,
} from '@prismata/react';

const NEWS = [
  { who: 'Mei Tanaka', did: 'Mei approved the pricing page' },
  { who: 'Luis Prado', did: 'Luis moved launch to Thursday' },
  { who: 'Ada Okafor', did: 'Ada added 3 tasks to the checklist' },
];

export default function Launch() {
  return (
    <Workspace panes={[{ id: 'launch', label: 'Northwind launch', children: (
      <Stack gap="lg">
        <Title level={3} step="title">Northwind launch</Title>
        <Tabs
          label="Project views"
          className="bare-tabs"
          items={[
            { id: 'overview', label: 'Overview', content: (
              <SimpleGrid minCellWidth="220px" gap="md">
                <StatCard label="Sign-ups" value="1,284" trend={{ direction: 'up', label: '12% up on last week' }} />
                <StatCard label="Open issues" value="17" period="5 fewer than yesterday" />
              </SimpleGrid>
            ) },
            { id: 'settings', label: 'Settings', content: (
              <Stack gap="md">
                <SegmentedControl label="Who can see it" defaultValue="team" options={[
                  { value: 'private', label: 'Private' }, { value: 'team', label: 'Team' }, { value: 'public', label: 'Public' },
                ]} />
                <Switch>Ask for a second reviewer</Switch>
              </Stack>
            ) },
            { id: 'activity', label: 'Activity', content: (
              <Stack gap="sm">
                {NEWS.map((one) => <Group key={one.who} gap="sm" align="center"><Avatar name={one.who} size="sm" /><Text>{one.did}</Text></Group>)}
              </Stack>
            ) },
          ]}
        />
        <Slider label="Rollout" defaultValue={0.4} minValue={0} maxValue={1} step={0.05} formatOptions={{ style: 'percent' }} />
        <Group justify="between" align="center" gap="md">
          <Switch defaultSelected>Notify the team</Switch>
          <Button variant="primary">Publish</Button>
        </Group>
      </Stack>
    ) }]} />
  );
}
