'use client';
/* Demo: DashboardShell with metrics and a chart. */
import { AppBar, BarChart, NavLink, Stack, StatCard } from '@prismata/react';
import { AnalyticsPanel, DashboardShell, MetricsRow } from '@prismata/react/blocks';

export default function Dashboard() {
  return (
    <DashboardShell
      header={<AppBar title="Sales" titleAs="h1" />}
      sidebar={(
        <Stack gap="2xs">
          <NavLink href="#overview" isCurrent>Overview</NavLink>
          <NavLink href="#orders">Orders</NavLink>
          <NavLink href="#customers">Customers</NavLink>
        </Stack>
      )}
    >
      <MetricsRow label="This quarter">
        <StatCard label="Revenue" value="€1.15m" trend={{ direction: 'up', label: 'Up 12%' }} />
        <StatCard label="Orders" value="5,010" trend={{ direction: 'up', label: 'Up 4%' }} />
        <StatCard label="Refunds" value="2.4%" trend={{ direction: 'down', label: 'Down 0.3 points' }} />
      </MetricsRow>
      <AnalyticsPanel title="Revenue by month">
        <BarChart label="Revenue by month" categories={['Sep', 'Oct', 'Nov']} series={[{ name: 'Revenue', values: [360, 380, 410] }]} format={(v) => `€${v}k`} />
      </AnalyticsPanel>
    </DashboardShell>
  );
}
