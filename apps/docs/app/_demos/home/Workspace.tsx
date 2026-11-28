/* Demo: the home page's live workspace. Every element, layout included, is a
   Prismata React component, so this file renders the same in your app. */
import {
  Avatar, AvatarGroup, Button, Group, Progress, SegmentedControl, SimpleGrid, Slider, Stack, StatCard,
  StatusBadge, Switch, Tabs, Text, Title,
} from '@prismata/react';

export default function Workspace() {
  return (
    <Stack gap="md">
      <Group justify="between" align="center">
        <Stack gap="2xs">
          <Text step="caption" tone="muted" weight="strong">Project</Text>
          <Title level={3} step="heading">Northwind launch</Title>
        </Stack>
        <AvatarGroup label="Team" max={3}>
          <Avatar name="Ada Okafor" />
          <Avatar name="Luis Prado" />
          <Avatar name="Mei Tanaka" />
          <Avatar name="Sam Ruiz" />
        </AvatarGroup>
      </Group>

      <Tabs
        label="Project views"
        items={[
          {
            id: 'overview', label: 'Overview', content: (
              <Stack gap="md">
                <SimpleGrid minCellWidth="200px" gap="sm">
                  <StatCard label="Sign-ups" value="1,284" period="this week" trend={{ direction: 'up', label: '12% up on last week' }} />
                  <StatCard label="Open issues" value="17" period="today" trend={{ direction: 'down', label: '5 fewer than yesterday' }} />
                </SimpleGrid>
                <Progress label="Launch checklist" value={72} />
                <Group gap="sm" wrap>
                  <StatusBadge status="success">On track</StatusBadge>
                  <StatusBadge status="attention">2 reviews due</StatusBadge>
                </Group>
              </Stack>
            ),
          },
          {
            id: 'settings', label: 'Settings', content: (
              <Stack gap="md">
                <Switch defaultSelected>Notify the team on publish</Switch>
                <Switch>Require a second reviewer</Switch>
                <SegmentedControl label="Visibility" defaultValue="team" options={[
                  { value: 'private', label: 'Private' }, { value: 'team', label: 'Team' }, { value: 'public', label: 'Public' },
                ]} />
                <Slider label="Rollout" defaultValue={0.4} formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.05} />
              </Stack>
            ),
          },
          {
            id: 'activity', label: 'Activity', content: (
              <Stack as="ul" gap="sm" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <Group as="li" gap="sm" align="center"><Avatar name="Mei Tanaka" size="sm" /> <Text>Mei approved the pricing page</Text></Group>
                <Group as="li" gap="sm" align="center"><Avatar name="Luis Prado" size="sm" /> <Text>Luis moved launch to Thursday</Text></Group>
                <Group as="li" gap="sm" align="center"><Avatar name="Ada Okafor" size="sm" /> <Text>Ada added 3 tasks to the checklist</Text></Group>
              </Stack>
            ),
          },
        ]}
      />

      <Group justify="end" gap="sm">
        <Button variant="quiet">Share</Button>
        <Button variant="primary">Publish</Button>
      </Group>
    </Stack>
  );
}
