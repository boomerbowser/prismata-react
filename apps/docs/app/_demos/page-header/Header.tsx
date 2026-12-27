'use client';
/* Demo: Page header with breadcrumbs and actions. */
import { Breadcrumbs, Button, Group, PageHeader } from '@prismata/react';

export default function Header() {
  return (
    <PageHeader
      title="Quarterly report"
      titleAs="h2"
      description="Published 28 November by Grace."
      breadcrumbs={<Breadcrumbs items={[{ id: 'r', label: 'Reports', href: '#r' }, { id: 'q', label: 'Quarterly report' }]} />}
      actions={<Group gap="sm"><Button variant="quiet">Share</Button><Button variant="primary">Edit</Button></Group>}
    />
  );
}
